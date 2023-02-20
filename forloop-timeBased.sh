#!/bin/bash
end=$((SECONDS+3600))

while [ $SECONDS -lt $end ]; do
   r=$(( $RANDOM % 10 )); echo $r
  curl 'https://ncb7-logging-otel-jucwb6gsyq-uc.a.run.app/graphql'  \
  -X POST \
  -H 'content-type: application/json' \
  --data '{
    "query": "{ user(id: '"$r"') { name } }"
  }';
done