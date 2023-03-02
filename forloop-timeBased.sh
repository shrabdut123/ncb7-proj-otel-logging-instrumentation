#!/bin/bash
end=$((SECONDS+3600))

while [ $SECONDS -lt $end ]; do
   r=$(( $RANDOM % 10 )); echo $r
  curl 'https://ncb7-otel-logging-jucwb6gsyq-lz.a.run.app/graphql'  \
  -X POST \
  -H 'content-type: application/json' \
  --data '{
    "query": "{ user(id: '"$r"') { name } }"
  }';
  sleep 1
done
