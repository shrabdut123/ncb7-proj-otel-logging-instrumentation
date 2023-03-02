/* eslint-disable no-console */
import { Logging } from '@google-cloud/logging';

class Logger {
  constructor(logName, severity, severityLevel) {
    this.severity = severity;
    this.logName = logName;
    this.severityLevel = severityLevel;
    const projectName = 'ingka-native-ikealabs-dev';
    const logging = new Logging({ projectId: projectName });
    this.myLogger = logging.log(logName);

  }

  async logMessage(data) {
    await this.myLogger.write(this.myLogger.entry({
      severity: this.severity,
      resource: { type: 'cloud_run_revision', labels: { service_name: 'ncb7-otel-logging' } },
    }, data));

  }
}

const errorLogger = new Logger('error', 'ERROR', 1);
// leave this for now
const debugLogger = new Logger('debug', 'DEBUG', 3);

// traceLogger to log details of incoming queries, outgoing calls, responses
const traceLogger = new Logger('trace', 'TRACE', 4);
const performanceLogger = new Logger('performance', 'INFO', 2);


export const log = {
  error: (errorData) => {
    errorLogger.logMessage.call(errorLogger, errorData);
  },
  debug: (debugInfo) => {
    debugLogger.logMessage.call(debugLogger, debugInfo);

  },
  trace: (traceInfo) => {
    traceLogger.logMessage.call(traceLogger, traceInfo);
  },
  performance: performanceLogger.logMessage.bind(performanceLogger),

};