// Concept web build: online play is turned off, so the realtime relay is a no-op stub.
const MQ={start(){},wake(){},sub(){},unsub(){},pub(){return 0;},up:[],conns:[]};
