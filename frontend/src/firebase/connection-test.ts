// Firebase connection test utility
import { db, auth } from './config';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';

export const testFirebaseConnection = async (): Promise<{
  firestore: boolean;
  auth: boolean;
  error?: string;
}> => {
  const results = {
    firestore: false,
    auth: false,
    error: undefined as string | undefined
  };

  try {
    // Test Firestore connection
    console.log('🔍 Testing Firestore connection...');
    
    // Try to write a test document
    const testCollection = collection(db, 'connection_test');
    const testDoc = await addDoc(testCollection, {
      test: true,
      timestamp: new Date(),
      message: 'Firebase connection test'
    });
    
    console.log('✅ Firestore write test successful');
    
    // Try to read the document back
    const snapshot = await getDocs(testCollection);
    if (!snapshot.empty) {
      console.log('✅ Firestore read test successful');
      results.firestore = true;
      
      // Clean up test document
      await deleteDoc(doc(db, 'connection_test', testDoc.id));
      console.log('🧹 Test document cleaned up');
    }
    
    // Test Auth service availability
    console.log('🔍 Testing Auth service...');
    if (auth) {
      console.log('✅ Auth service initialized');
      results.auth = true;
    }
    

    
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    results.error = (error as Error).message;
  }
  
  return results;
};

export const logConnectionStatus = async (): Promise<void> => {
  console.log('🚀 Starting Firebase connection test...');
  
  const results = await testFirebaseConnection();
  
  console.log('\n📊 Firebase Connection Test Results:');
  console.log(`Firestore: ${results.firestore ? '✅ Connected' : '❌ Failed'}`);
  console.log(`Auth: ${results.auth ? '✅ Available' : '❌ Failed'}`);
  
  if (results.error) {
    console.log(`Error: ${results.error}`);
  }
  
  const allConnected = results.firestore && results.auth;
  console.log(`\n${allConnected ? '🎉 All services connected successfully!' : '⚠️ Some services failed to connect'}`);
};

// Auto-run connection test in development
if (import.meta.env.DEV) {
  logConnectionStatus().catch(console.error);
}