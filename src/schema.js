import { makeExecutableSchema } from 'graphql-tools';
import typeDefs from './types.graphql';
import users from '../data/users';
import { Logging } from '@google-cloud/logging';
const { projectId } = 'ingka-native-ikealabs-dev';
const logging = new Logging({ projectId });
import {log as Log }from './logger';
const { Firestore } = require('@google-cloud/firestore')

const firestore = new Firestore()
// Selects the log to write to
const log = logging.log('my-log');

const resolvers = {
    Query: {
        user:  async (_, args) => {
           try {
            const sampleDataRef = firestore.collection('sampleData');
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