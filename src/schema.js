import { makeExecutableSchema } from 'graphql-tools';
import typeDefs from './types.graphql';
import {log as Log }from './logger';
const { Firestore } = require('@google-cloud/firestore')
const {ErrorReporting} = require('@google-cloud/error-reporting');
const { ConsoleSpanExporter } = require('@opentelemetry/sdk-trace-base');
const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-http");

const {
	BasicTracerProvider,
	SimpleSpanProcessor,
} = require("@opentelemetry/tracing");
const { CollectorTraceExporter } = require("@opentelemetry/exporter-collector");
const { Resource } = require("@opentelemetry/resources");
const {
	SemanticResourceAttributes,
} = require("@opentelemetry/semantic-conventions");

const opentelemetry = require("@opentelemetry/sdk-node");
const {
	getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const exporter = new OTLPTraceExporter({
  url: "https://ncb7-otel-logging-collector-jucwb6gsyq-lz.a.run.app/v1/traces"
});

const provider = new BasicTracerProvider({
	resource: new Resource({
		[SemanticResourceAttributes.SERVICE_NAME]: "ncb-logging-service",
	}),
});
provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
// Uncomment to see spans inside console
// provider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));
provider.register();
const sdk = new opentelemetry.NodeSDK({
	traceExporter: new opentelemetry.tracing.ConsoleSpanExporter(),
	instrumentations: [getNodeAutoInstrumentations()],
});

sdk
	.start()
	.then(() => {
		console.log("Tracing initialized");
	})
	.catch((error) => console.log("Error initializing tracing", error));
// Instantiates a client
const errors = new ErrorReporting({
  projectId: 'ingka-native-ikealabs-dev',
  reportMode: 'always',
  })
  const firestore = new Firestore()

const resolvers = {
    Query: {
        user:  async (_, args) => {
         
           try {
             // Create a span. A span must be closed.

          const sampleDataRef = firestore.collection('sampleData');


          const snapshot = await sampleDataRef.where('id', '==', args.id).get();
         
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