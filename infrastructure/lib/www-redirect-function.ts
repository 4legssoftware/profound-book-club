import { Function, FunctionCode } from 'aws-cdk-lib/aws-cloudfront';
import { Construct } from 'constructs';
import { Environment } from './env-config';

export class WwwRedirectFunction extends Construct {
  public readonly function: Function;

  constructor(scope: Construct, id: string, environment: Environment) {
    super(scope, id);

    this.function = new Function(this, 'Function', {
      code: FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var host = request.headers.host.value;
  if (host.indexOf('www.') === 0) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: 'https://' + host.substring(4) + request.uri }
      }
    };
  }

  var uri = request.uri;
  var query = '';
  var qsKeys = Object.keys(request.querystring);
  if (qsKeys.length > 0) {
    var parts = [];
    for (var i = 0; i < qsKeys.length; i++) {
      var key = qsKeys[i];
      var entry = request.querystring[key];
      if (entry.multiValue) {
        for (var j = 0; j < entry.multiValue.length; j++) {
          parts.push(key + '=' + entry.multiValue[j].value);
        }
      } else {
        parts.push(key + '=' + entry.value);
      }
    }
    query = '?' + parts.join('&');
  }

  // /index.html and /dir/index.html duplicate the directory URL.
  if (uri === '/index.html' || (uri.length > 11 && uri.substring(uri.length - 11) === '/index.html')) {
    var indexTarget = uri === '/index.html' ? '/' : uri.substring(0, uri.length - 'index.html'.length);
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: 'https://' + host + indexTarget + query }
      }
    };
  }

  // Extensionless paths without a trailing slash duplicate the slash form.
  if (uri.indexOf('.') === -1 && uri.charAt(uri.length - 1) !== '/') {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: 'https://' + host + uri + '/' + query }
      }
    };
  }

  // Astro writes each route to a directory index. S3 has no directory index
  // except the distribution's default root object.
  if (uri.indexOf('.') === -1) {
    request.uri = uri + 'index.html';
  }
  return request;
}
      `.trim()),
      functionName: `profound-book-club-${environment}-www-redirect`,
    });
  }
}
