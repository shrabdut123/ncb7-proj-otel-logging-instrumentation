import { makeExecutableSchema } from 'graphql-tools';
import typeDefs from './types.graphql';
import { Logging } from '@google-cloud/logging';
const { projectId } = 'ingka-native-ikealabs-dev';
const logging = new Logging({ projectId });
import {log as Log }from './logger';
const { Firestore } = require('@google-cloud/firestore')
const {ErrorReporting} = require('@google-cloud/error-reporting');
const opentelemetry = require('@opentelemetry/api');
const { Resource } = require('@opentelemetry/resources');
const { SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions');
const { BasicTracerProvider, ConsoleSpanExporter, SimpleSpanProcessor } = require('@opentelemetry/sdk-trace-base');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');

const provider = new BasicTracerProvider({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'otel-service',
  }),
});

// Configure span processor to send spans to the exporter
const exporter = new JaegerExporter({
  endpoint: 'http://localhost:14268/api/traces',
});
provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
provider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));

/**
 * Initialize the OpenTelemetry APIs to use the BasicTracerProvider bindings.
 *
 * This registers the tracer provider with the OpenTelemetry API as the global
 * tracer provider. This means when you call API methods like
 * `opentelemetry.trace.getTracer`, they will use this tracer provider. If you
 * do not register a global tracer provider, instrumentation which calls these
 * methods will receive no-op implementations.
 */
 provider.register();
 const tracer = opentelemetry.trace.getTracer('example-basic-tracer-node');

// Instantiates a client
const errors = new ErrorReporting({
  projectId: 'ingka-native-ikealabs-dev',
  reportMode: 'always',
  })
  const firestore = new Firestore()
// Selects the log to write to
const log = logging.log('my-log');

const resolvers = {
    Query: {
        user:  async (_, args) => {
         
           try {
             // Create a span. A span must be closed.
          const parentSpan = tracer.startSpan('main');

          const sampleDataRef = firestore.collection('sampleData');

          const ctx = opentelemetry.trace.setSpan(opentelemetry.context.active(), parentSpan);

          const span = tracer.startSpan('doOtelWork', undefined, ctx);
          const snapshot = await sampleDataRef.where('id', '==', args.id).get();

          // Set attributes to the span.
          span.setAttribute('key', 'value');
          // Annotate our span to capture metadata about our operation
          span.addEvent('invoking doOtelWork from sample application');
          span.end();

          // Be sure to end the span.
          parentSpan.end();
          // flush and close the connection.
          exporter.shutdown();
            if (snapshot.empty) {
                console.log('No matching documents.');
                Log.error({
                    message: `No matching documents found for ${args.id}`,
                    id:args.id,
                  });
                  errors.report('Something broke!');
                  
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
            // Reports a simple error
            errors.report('Something broke!');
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