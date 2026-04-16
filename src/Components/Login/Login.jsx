import React from 'react'
import { Form,Formik, Field} from 'formik'
import { createUserWithEmailAndPassword,signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../lib/firebase'
import './login.css'
import { useState } from 'react'
import avatar from '../../assets/images/avatar.png'
import { toast } from 'react-toastify'
import { db } from '../lib/firebase'
import { setDoc, doc } from 'firebase/firestore'
import { uploadToCloudinary } from '../lib/cloudinary'
const Login = () => {
    const [img,setImg] = useState({
        file:null,
        url:''
    });
    const [loading,setLoading] = useState(false);
    const handelAvatar=(e)=>{
        if(e.target.files[0]){
            setImg({
            file:e.target.files[0],
            url:URL.createObjectURL(e.target.files[0])
        })
        }
    }
const handelRegister = async (values) => {
  setLoading(true);
  try {
    const res = await createUserWithEmailAndPassword(
      auth,
      values.email,
      values.password
    );

    await res.user.reload();

    let imgUrl = "";

   if (img.file) {
  imgUrl = await uploadToCloudinary(img.file);
}

    await setDoc(doc(db, "users", res.user.uid), {
      username: values.username,
      email: values.email,
      avatar: imgUrl || "",
      id: res.user.uid,
      blocked: [],
    });

    await setDoc(doc(db, "userchats", res.user.uid), {
      chats: [],
    });

    toast.success("Account created! You can login now!");
  } catch (err) {
    console.log(err);
    toast.error(err.message);
  }
  finally{
    setLoading(false);
  }
};
    const handelLogin =async (values)=>{
        setLoading(true);
    
       try{
        await signInWithEmailAndPassword(auth,values.email,values.password);
        
       }
        catch(err){
            console.log(err);
            toast.error(err.message);
        }
        finally{
            setLoading(false);
        }
    }
  return (
    <div className='login'>
        <div className="item">
            <h2>welcome back,</h2>
            <Formik initialValues={{email:'',password:''}} onSubmit={handelLogin}>
                <Form>
                    <Field type="email" placeholder='Email' name='email' />
                    <Field type="password" placeholder='Password' name='password' />
                    <button type='submit' disabled={loading}>
                        Sign In
                    </button>
                </Form>
            </Formik>
        </div>
        <div className="separator"></div>
        <div className="item">
            <h2>Create an Account</h2>
            <Formik initialValues={{username:'',email:'',password:''}}
             onSubmit={handelRegister}>
                <Form>
                    <label htmlFor="file">
                        <img src={img.url|| avatar} alt="" />
                        Upload an Image
                    </label>
                    <input type="file" id='file' style={{display:'none'}} onChange={handelAvatar}/>
                    <Field type="text" placeholder='Username' name='username'/>
                    <Field type="email" placeholder='Email' name='email' />
                    <Field type="password" placeholder='Password' name='password' />
                    <button type='submit' disabled={loading}>
                      {loading ? 'loading...' : 'Sign Up'}
                    </button>
                </Form>
            </Formik>
        </div>
    </div>
  )
}

export default Login