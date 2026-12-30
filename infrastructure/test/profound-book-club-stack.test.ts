import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { CertificateStack } from '../lib/certificate-stack';
import { Environment, envConfig, getWwwHostname } from '../lib/env-config';
import { ProfoundBookClubStack } from '../profound-book-club-stack';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://cloud.umami.is",
  "connect-src 'self' https://cloud.umami.is https://gateway.umami.is",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

type HeaderItem = { Header: string; Value: string; Override: boolean };

type PolicyResource = {
  Properties: {
    ResponseHeadersPolicyConfig: {
      SecurityHeadersConfig: { ContentTypeOptions?: { Override: boolean } };
      CustomHeadersConfig?: { Items: HeaderItem[] };
    };
  };
};

type CacheBehavior = {
  PathPattern?: string;
  TargetOriginId?: string;
  ViewerProtocolPolicy?: string;
  ResponseHeadersPolicyId?: unknown;
  FunctionAssociations?: { EventType: string }[];
};

type DistributionResource = {
  Properties: {
    DistributionConfig: {
      DefaultCacheBehavior: CacheBehavior;
      CacheBehaviors?: CacheBehavior[];
      Origins: { OriginAccessControlId?: unknown }[];
    };
  };
};

const NOINDEX: HeaderItem = { Header: 'X-Robots-Tag', Value: 'noindex', Override: true };
const INLINE_PDF: HeaderItem = { Header: 'Content-Disposition', Value: 'inline', Override: true };

function customHeaderItems(policy: PolicyResource): HeaderItem[] {
  return policy.Properties.ResponseHeadersPolicyConfig.CustomHeadersConfig?.Items ?? [];
}

function distributionConfig(template: Template): DistributionResource['Properties']['DistributionConfig'] {
  const distributions = Object.values(
    template.findResources('AWS::CloudFront::Distribution'),
  ) as DistributionResource[];
  return distributions[0].Properties.DistributionConfig;
}

function expectSecurityHeaders(template: Template, environment: Environment, wwwFunction: boolean): void {
  template.resourceCountIs('AWS::CloudFront::ResponseHeadersPolicy', 2);
  template.hasResourceProperties('AWS::CloudFront::ResponseHeadersPolicy', {
    ResponseHeadersPolicyConfig: Match.objectLike({
      SecurityHeadersConfig: {
        ContentSecurityPolicy: {
          ContentSecurityPolicy: CONTENT_SECURITY_POLICY,
          Override: true,
        },
        ContentTypeOptions: { Override: true },
        FrameOptions: { FrameOption: 'DENY', Override: true },
        ReferrerPolicy: {
          ReferrerPolicy: 'strict-origin-when-cross-origin',
          Override: true,
        },
        StrictTransportSecurity: {
          AccessControlMaxAgeSec: 63072000,
          IncludeSubdomains: true,
          Override: true,
        },
      },
    }),
  });

  const policies = Object.values(
    template.findResources('AWS::CloudFront::ResponseHeadersPolicy'),
  ) as PolicyResource[];
  for (const policy of policies) {
    expect(policy.Properties.ResponseHeadersPolicyConfig.SecurityHeadersConfig.ContentTypeOptions).toEqual({
      Override: true,
    });
  }

  const pdfPolicies = policies.filter((policy) =>
    customHeaderItems(policy).some((item) => item.Header === 'Content-Disposition'),
  );
  const pagePolicies = policies.filter((policy) => !pdfPolicies.includes(policy));
  expect(pdfPolicies).toHaveLength(1);
  expect(pagePolicies).toHaveLength(1);

  const pageHeaders = customHeaderItems(pagePolicies[0]);
  const pdfHeaders = customHeaderItems(pdfPolicies[0]);
  expect(pageHeaders.some((item) => item.Header === 'Content-Disposition')).toBe(false);
  if (environment === 'prod') {
    expect(pageHeaders).toEqual([]);
    expect(pdfHeaders).toEqual([INLINE_PDF]);
  } else {
    expect(pageHeaders).toEqual([NOINDEX]);
    expect(pdfHeaders).toEqual(expect.arrayContaining([INLINE_PDF, NOINDEX]));
    expect(pdfHeaders).toHaveLength(2);
  }

  const config = distributionConfig(template);
  expect(config.Origins).toHaveLength(1);
  expect(config.Origins[0].OriginAccessControlId).toEqual(expect.anything());
  const pdfBehavior = config.CacheBehaviors?.find((behavior) => behavior.PathPattern === '/resource-files/*');
  expect(pdfBehavior).toEqual(
    expect.objectContaining({
      TargetOriginId: config.DefaultCacheBehavior.TargetOriginId,
      ViewerProtocolPolicy: 'redirect-to-https',
    }),
  );
  expect(pdfBehavior?.ResponseHeadersPolicyId).toBeDefined();
  if (wwwFunction) {
    expect(pdfBehavior?.FunctionAssociations).toEqual(
      expect.arrayContaining([expect.objectContaining({ EventType: 'viewer-request' })]),
    );
  } else {
    expect(pdfBehavior?.FunctionAssociations).toBeUndefined();
  }
}

describe('ProfoundBookClubStack', () => {
  test('creates private S3 bucket with OAC-backed CloudFront distribution', () => {
    const app = new App();
    const stack = new ProfoundBookClubStack(app, 'TestStack', {
      env: envConfig.dev,
      fqdnRoot: envConfig.dev.fqdnRoot,
      bucketName: envConfig.dev.bucketName,
      environment: 'dev',
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });

    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        DefaultRootObject: 'index.html',
        CustomErrorResponses: Match.arrayWith([
          Match.objectLike({
            ErrorCode: 404,
            ResponseCode: 404,
            ResponsePagePath: '/404.html',
          }),
          Match.objectLike({
            ErrorCode: 403,
            ResponseCode: 404,
            ResponsePagePath: '/404.html',
          }),
        ]),
        Origins: Match.arrayWith([
          Match.objectLike({
            OriginAccessControlId: Match.anyValue(),
          }),
        ]),
      }),
    });
  });

  test('with certificate adds www redirect function and alternate domain names', () => {
    const app = new App();
    const stack = new ProfoundBookClubStack(app, 'TestStackCert', {
      env: envConfig.prod,
      fqdnRoot: envConfig.prod.fqdnRoot,
      bucketName: envConfig.prod.bucketName,
      environment: 'prod',
      certificateArn:
        'arn:aws:acm:us-east-1:727508844146:certificate/00000000-0000-0000-0000-000000000000',
    });

    const template = Template.fromStack(stack);

    template.resourceCountIs('AWS::CloudFront::Function', 1);
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp("host\\.indexOf\\('www\\.'\\) === 0"),
    });
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp("uri === '/index\\.html'"),
    });
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp("uri \\+ '/' \\+ query"),
    });
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp("request\\.uri = uri \\+ 'index\\.html'"),
    });
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp('request\\.querystring'),
    });
    template.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionCode: Match.stringLikeRegexp('statusCode: 301'),
    });
    template.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        Aliases: Match.arrayEquals([
          envConfig.prod.fqdnRoot,
          getWwwHostname(envConfig.prod.fqdnRoot),
        ]),
        DefaultCacheBehavior: Match.objectLike({
          FunctionAssociations: Match.arrayWith([
            Match.objectLike({
              EventType: 'viewer-request',
            }),
          ]),
        }),
      }),
    });
    expectSecurityHeaders(template, 'prod', true);
  });

  test.each(['dev', 'stage'] as const)('%s distribution sends security headers and noindex', (environment) => {
    const app = new App();
    const stack = new ProfoundBookClubStack(app, `TestStackNoindex-${environment}`, {
      env: envConfig[environment],
      fqdnRoot: envConfig[environment].fqdnRoot,
      bucketName: envConfig[environment].bucketName,
      environment,
    });

    const template = Template.fromStack(stack);

    expectSecurityHeaders(template, environment, false);
  });
});

describe('CertificateStack', () => {
  test('requests certificate in us-east-1 with www SAN', () => {
    const app = new App();
    const stack = new CertificateStack(app, 'TestCertStack', {
      env: { account: envConfig.dev.account, region: 'us-east-1' },
      fqdnRoot: envConfig.dev.fqdnRoot,
      environment: 'dev',
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::CertificateManager::Certificate', {
      DomainName: envConfig.dev.fqdnRoot,
      SubjectAlternativeNames: [getWwwHostname(envConfig.dev.fqdnRoot)],
      ValidationMethod: 'DNS',
    });
  });
});
