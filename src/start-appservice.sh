#!/bin/bash

/usr/bin/otelcol-contrib --config=/etc/otel-collector/config.yaml &

export OTEL_TRACES_EXPORTER=otlp
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
export OTEL_RESOURCE_ATTRIBUTES="legalCompany=ingka,systemName=NCJSONTRANSFORM,service.name=$GCP_USER-jsonservice,environment=oi-o11y-lab"
yarn start