import { Duration } from 'aws-cdk-lib';
import {
  HeadersFrameOption,
  HeadersReferrerPolicy,
  ResponseHeadersPolicy,
} from 'aws-cdk-lib/aws-cloudfront';
import { Construct } from 'constructs';
import { Environment } from './env-config';

// Semicolon-separated, no trailing semicolon. CloudFront sends this value as Content-Security-Policy.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://cloud.umami.is",
  // Cloud serves the script from cloud.umami.is and posts pageviews to gateway.umami.is.
  "connect-src 'self' https://cloud.umami.is https://gateway.umami.is",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

// Two years. Preload is omitted: submitting the domain to the HSTS preload list is hard to undo.
const HSTS_MAX_AGE = Duration.days(730);

const SECURITY_HEADERS_BEHAVIOR = {
  contentSecurityPolicy: {
    contentSecurityPolicy: CONTENT_SECURITY_POLICY,
    override: true,
  },
  contentTypeOptions: { override: true },
  frameOptions: { frameOption: HeadersFrameOption.DENY, override: true },
  referrerPolicy: {
    referrerPolicy: HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
    override: true,
  },
  strictTransportSecurity: {
    accessControlMaxAge: HSTS_MAX_AGE,
    includeSubdomains: true,
    override: true,
  },
};

type CustomHeader = { header: string; value: string; override: boolean };

function customHeadersBehavior(environment: Environment, extra: CustomHeader[]) {
  const customHeaders = [
    ...extra,
    ...(environment === 'prod' ? [] : [{ header: 'X-Robots-Tag', value: 'noindex', override: true }]),
  ];
  if (customHeaders.length === 0) {
    return undefined;
  }
  return { customHeaders };
}

export function securityHeadersPolicy(scope: Construct, environment: Environment): ResponseHeadersPolicy {
  return new ResponseHeadersPolicy(scope, 'SecurityHeaders', {
    comment: `profound-book-club ${environment} security headers`,
    securityHeadersBehavior: SECURITY_HEADERS_BEHAVIOR,
    customHeadersBehavior: customHeadersBehavior(environment, []),
  });
}

// Content-Disposition belongs on PDFs only. The page policy must not send it.
export function pdfResponseHeadersPolicy(scope: Construct, environment: Environment): ResponseHeadersPolicy {
  return new ResponseHeadersPolicy(scope, 'PdfResponseHeaders', {
    comment: `profound-book-club ${environment} pdf response headers`,
    securityHeadersBehavior: SECURITY_HEADERS_BEHAVIOR,
    customHeadersBehavior: customHeadersBehavior(environment, [
      { header: 'Content-Disposition', value: 'inline', override: true },
    ]),
  });
}
