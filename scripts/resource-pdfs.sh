#!/bin/bash

# Caller sets AWS_PROFILE. Do not call load_cdk_aws_credentials: that helper unsets the profile and is for CDK.
set -euo pipefail

REGION=us-east-2
STACK_NAME=ProfoundBookClubStack

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LOCAL_DIR="$REPO_ROOT/resource-pdfs"

usage() {
  echo "Usage: AWS_PROFILE=<profile> $0 publish|list|delete <catalog-id>" >&2
  exit 1
}

if [[ -z "${AWS_PROFILE:-}" ]]; then
  echo "AWS_PROFILE is unset. Example: AWS_PROFILE=profound-book-club-dev $0 publish" >&2
  exit 1
fi

stack_output() {
  local key="$1"
  aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --query "Stacks[0].Outputs[?OutputKey==\`${key}\`].OutputValue" \
    --output text
}

require_bucket() {
  BUCKET="$(stack_output BucketName)"
  if [[ -z "$BUCKET" || "$BUCKET" == "None" ]]; then
    echo "BucketName not found on stack $STACK_NAME. Deploy infrastructure first." >&2
    exit 1
  fi
}

require_distribution() {
  DIST_ID="$(stack_output DistributionId)"
  if [[ -z "$DIST_ID" || "$DIST_ID" == "None" ]]; then
    echo "DistributionId not found on stack $STACK_NAME. Deploy infrastructure first." >&2
    exit 1
  fi
}

invalidate() {
  local path="$1"
  aws cloudfront create-invalidation \
    --distribution-id "$DIST_ID" \
    --paths "$path" \
    --query 'Invalidation.{Id:Id,Status:Status}' \
    --output table
}

cmd="${1:-}"
if [[ $# -gt 0 ]]; then
  shift
fi

case "$cmd" in
  publish)
    [[ $# -eq 0 ]] || usage
    shopt -s nullglob
    pdfs=("$LOCAL_DIR"/*.pdf)
    if ((${#pdfs[@]} == 0)); then
      echo "resource-pdfs/ is missing or empty." >&2
      exit 1
    fi
    require_bucket
    require_distribution
    echo "Publishing ${#pdfs[@]} PDF(s) to s3://${BUCKET}/resource-files/ ..."
    aws s3 sync "$LOCAL_DIR/" "s3://${BUCKET}/resource-files/" \
      --exclude '*' \
      --include '*.pdf' \
      --exclude '.*' \
      --exclude '*/.*' \
      --content-type 'application/pdf' \
      --content-disposition 'inline' \
      --no-guess-mime-type
    invalidate '/resource-files/*'
    ;;
  list)
    [[ $# -eq 0 ]] || usage
    require_bucket
    aws s3 ls "s3://${BUCKET}/resource-files/"
    ;;
  delete)
    [[ $# -eq 1 ]] || usage
    catalog_id="$1"
    if [[ -z "$catalog_id" || "$catalog_id" == */* ]]; then
      echo "delete takes one catalog id and rejects a slash." >&2
      exit 1
    fi
    require_bucket
    require_distribution
    echo "Deleting s3://${BUCKET}/resource-files/${catalog_id}.pdf ..."
    aws s3 rm "s3://${BUCKET}/resource-files/${catalog_id}.pdf"
    invalidate "/resource-files/${catalog_id}.pdf"
    ;;
  *)
    usage
    ;;
esac
