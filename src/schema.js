'use strict';
require('../tracer')
import { makeExecutableSchema } from 'graphql-tools';
import typeDefs from './types.graphql';
import {log as Log }from './logger';
const opentelemetry = require('@opentelemetry/api');
const { Firestore } = require('@google-cloud/firestore')
const tracer = opentelemetry.trace.getTracer('example-basic-tracer-node');


const firestore = new Firestore()

const resolvers = {
    Query: {
        user:  async (_, args) => {
         
           try {
           // Create a span. A span must be closed.
            const serviceSpan = tracer.startSpan('serviceSpan');
            const ctx = opentelemetry.trace.setSpan(opentelemetry.context.active(), serviceSpan);
            const span = tracer.startSpan('doWork', undefined, ctx);
            const sampleDataRef = firestore.collection('sampleData');
            // Set attributes to the span.
            span.setAttribute('key', 'value');

            // Annotate our span to capture metadata about our operation
            span.addEvent('inside schema query fns');
            span.end();
            // Be sure to end the span.
            serviceSpan.end();

          const snapshot = await sampleDataRef.where('id', '==', args.id).get();
         
            if (snapshot.empty) {
                console.log('No matching documents.');
                Log.error({
                    message: `No matching documents found for ${args.id}`,
                    id:args.id,
                  });                  
                return;
                }
            const myuser =  snapshot.docs[0].data();
           
            Log.debug({
                call:'getUserData',
                message: myuser.age,
                name: myuser.name
              });
            return myuser;
          } catch (error) {
            console.error('error getting document', error);
            Log.error({
                message: `Error getting documentfor ${args.id}`,
            })
             process.exit();
          }
          finally{
            Log.performance({
                system: 'firestore',
              });
          }
        }
        ,
        totalUsers: () => users.length,
        allUsers: () => users,
    }  
}

export default makeExecutableSchema({ typeDefs, resolvers });