import React, { useEffect } from "react";
import "./App.css";
import List from "./Components/List/List";
import Chat from "./Components/Chat/Chat";
import Detail from "./Components/Detail/Detail";
import Login from "./Components/Login/Login";
import Notification from "./Components/Notification/Notification";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./Components/lib/firebase";

import { useSelector, useDispatch } from "react-redux";
import { fetchUserInfo } from "./Components/lib/Redux/UserSlice";

const App = () => {
  const { currentUser, isLoading } = useSelector((state) => state.user);
  const { chatId} = useSelector((state) => state.chat);
  const dispatch = useDispatch();

  useEffect(() => {
    const unSub = onAuthStateChanged(auth, (user) => {
      if (user) {
        dispatch(fetchUserInfo(user?.uid));
      } else {
        dispatch(fetchUserInfo(null));
      }
    });

    return () => unSub();
  }, [dispatch]);

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      {currentUser ? (
        <>
          <List/>
          {chatId && <Chat />}
          {chatId && <Detail />}
        </>
      ) : (
        <Login />
      )}

      <Notification />
    </div>
  );
};

export default App;