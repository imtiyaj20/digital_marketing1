/**
 * Firebase Configuration & Database Setup (Compat Version for Local File Execution)
 * To deploy: 
 * 1. Create a Firebase project at console.firebase.google.com
 * 2. Enable Web App and copy your config below
 * 3. Enable Firestore Database
 * 4. Enable Authentication (Email/Password)
 */

// TODO: Replace with your actual Firebase project config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase using the global 'firebase' object provided by compat scripts
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const auth = firebase.auth();

// Export for global use in other scripts
window.firebaseAPI = {
    db,
    auth,
    collection: (db, path) => db.collection(path),
    addDoc: (collectionRef, data) => collectionRef.add(data),
    getDocs: (collectionRef) => collectionRef.get(),
    doc: (db, ...paths) => db.doc(paths.join('/')),
    updateDoc: (docRef, data) => docRef.update(data),
    deleteDoc: (docRef) => docRef.delete(),
    signInWithEmailAndPassword: (auth, email, password) => auth.signInWithEmailAndPassword(email, password),
    onAuthStateChanged: (auth, callback) => auth.onAuthStateChanged(callback),
    signOut: (auth) => auth.signOut(),
    query: (collectionRef, ...constraints) => {
        // Simple map for compat queries
        let q = collectionRef;
        constraints.forEach(c => {
            if (c.type === 'where') q = q.where(c.field, c.op, c.val);
        });
        return q;
    },
    where: (field, op, val) => ({ type: 'where', field, op, val }),
    onSnapshot: (ref, onNext, onError) => ref.onSnapshot(onNext, onError),
    increment: (n) => firebase.firestore.FieldValue.increment(n),
    getDoc: (docRef) => docRef.get(),
    setDoc: (docRef, data, options) => docRef.set(data, options)
};

// Dummy logic to handle Vercel deployment missing-credentials alert on frontend
if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    console.warn("Firebase is not connected. Admin and dynamic functions will use local dummy data until you add your Firebase credentials.");
}
