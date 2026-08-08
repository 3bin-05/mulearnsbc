import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAe53WNGqSJ5eu_83Tbo0YNMpGfraaWz98",
  authDomain: "mulaernsbc-backend.firebaseapp.com",
  projectId: "mulaernsbc-backend",
  storageBucket: "mulaernsbc-backend.firebasestorage.app",
  messagingSenderId: "332590852064",
  appId: "1:332590852064:web:32ab433cee2722bf0f2d85",
  measurementId: "G-5ER0BLFCCC"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const snap = await getDocs(collection(db, 'execom', '2026-27', 'members'));
snap.forEach(doc => {
  const data = doc.data();
  console.log(JSON.stringify({
    id: doc.id,
    name: data.name,
    position: data.position,
    roleTitle: data.roleTitle,
    socials: data.socials,
    bio: data.bio,
    imageUrl: data.imageUrl,
    username: data.username || doc.id
  }));
});
process.exit(0);
