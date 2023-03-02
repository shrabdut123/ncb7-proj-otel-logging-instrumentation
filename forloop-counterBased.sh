#!/bin/bash
for ((i=1;i<=100;i++)); 
do 
r=$(( $RANDOM % 10 )); echo $r
curl 'https://ncb7-otel-logging-jucwb6gsyq-lz.a.run.app/graphql'  \
  -X POST \
  -H 'content-type: application/json' \
  --data '{
    "query": "{ user(id: '"$r"') { name } }"
  }'; done