"use strict";

const {
	SimpleSpanProcessor,
} = require("@opentelemetry/tracing");
const { NodeTracerProvider } = require("@opentelemetry/sdk-trace-node");
const { ConsoleSpanExporter } = require('@opentelemetry/sdk-trace-base');

const { Resource } = require("@opentelemetry/resources");
const {
	SemanticResourceAttributes,
} = require("@opentelemetry/semantic-conventions");

const opentelemetry = require("@opentelemetry/sdk-node");
const {
	getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-http");
const provider = new NodeTracerProvider({
	resource: new Resource({
		[SemanticResourceAttributes.SERVICE_NAME]: "ncb-logging-service-gooood",
	}),
});
const exporter = new OTLPTraceExporter({
	url: "https://ncb7-otel-logging-collector-jucwb6gsyq-lz.a.run.app/v1/traces"
});


provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
// Uncomment to see spans inside console
provider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));
provider.register();
const sdk = new opentelemetry.NodeSDK({
	traceExporter: exporter,
	instrumentations: [getNodeAutoInstrumentations()],
});

sdk
	.start()
	.then(() => {
		console.log("Tracing initialized");
	})
	.catch((error) => console.log("Error initializing tracing", error));

process.on("SIGTERM", () => {
	sdk
		.shutdown()
		.then(() => console.log("Tracing terminated"))
		.catch((error) => console.log("Error terminating tracing", error))
		.finally(() => process.exit(0));
});