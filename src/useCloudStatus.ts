import {useEffect,useSyncExternalStore} from 'react';
import {checkConnection,getConnection,subscribeConnection} from './connection';
export function useCloudStatus(){const status=useSyncExternalStore(subscribeConnection,getConnection);useEffect(()=>{void checkConnection();},[]);return status;}
