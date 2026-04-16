import React, { useState } from 'react'
import './AddUser.css'
import { Form,Formik, Field} from 'formik'
import avatar from '../../assets/images/avatar.png'
import { db } from '../lib/firebase'
import { useSelector } from 'react-redux'
import { arrayUnion, collection, doc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
const AddUser = () => {
    const {currentUser}=useSelector((state)=>state.user);
    const [user,setUser]=useState(null);
    const handelSearch=async(values)=>{
        const {username}=values;
        try{
            const userRef = collection(db, "users");
            const q = query(userRef, where("username", "==", username));

            const querySnapshot = await getDocs(q);
            if(!querySnapshot.empty){
                setUser(querySnapshot.docs[0].data());
            }
        }
        catch(err){
            console.log(err);
        }
    }
  const handelAdd = async () => {
  const chatRef = collection(db, "chats");
  const userChatRef = collection(db, "userchats");

  try {
    const newChatRef = doc(chatRef);

    await setDoc(newChatRef, {
      createdAt: serverTimestamp(),
      messages: [],
    });

    // add to selected user
    await setDoc(
      doc(userChatRef, user.id),
      {
        chats: arrayUnion({
          chatId: newChatRef.id,
          lastMessage: "",
          receiverId: currentUser.id,
          updatedAt: Date.now(),
        }),
      },
      { merge: true }
    );

    // add to current user
    await setDoc(
      doc(userChatRef, currentUser.id),
      {
        chats: arrayUnion({
          chatId: newChatRef.id,
          lastMessage: "",
          receiverId: user.id,
          updatedAt: Date.now(),
        }),
      },
      { merge: true }
    );

    setUser(null);

  } catch (err) {
    console.log(err);
  }
};
  return (
    <div className='addUser'>
        <Formik initialValues={{username:''}}
         onSubmit={handelSearch}>
            <Form>
                <Field type="text" placeholder='Username' name='username'/>
                <button type='submit'>Search</button>
            </Form>
        </Formik>
       {user && <div className="user">
            <div className="detail">
                <img src={user.avatar||avatar} alt="" />
                <span>{user.username}</span>
            </div>
            <button type='button' onClick={handelAdd}>Add User</button>
        </div>}
    </div>
  )
}

export default AddUser