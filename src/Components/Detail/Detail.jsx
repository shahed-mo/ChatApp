import React from "react";
import "./detail.css";
import avatar from "../../assets/images/avatar.png";
import arrowUp from "../../assets/images/arrowUp.png";
import arrowDown from "../../assets/images/arrowDown.png";
import bg from "../../assets/images/bg.jpg";
import download from "../../assets/images/download.png";

import { useDispatch, useSelector } from "react-redux";
import { auth, db } from "../lib/firebase";
import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore";

import { changeBlock, resetChat } from "../lib/Redux/ChatSlice";

const Detail = () => {
  const dispatch = useDispatch();

  const { user, isReceiverBlocked } = useSelector((state) => state.chat);
  const { currentUser } = useSelector((state) => state.user);

  const handelBlock = async () => {
    if (!user || !currentUser) return;

    const userDocRef = doc(db, "users", currentUser.id);

    try {
      await updateDoc(userDocRef, {
        blocked: isReceiverBlocked
          ? arrayRemove(user.id)
          : arrayUnion(user.id),
      });

      dispatch(changeBlock());
    } catch (err) {
      console.log(err);
    }
  };

  const handelLogout = async () => {
    await auth.signOut();
    dispatch(resetChat());
  };

  return (
    <div className="detail">
      <div className="user">
        <img src={currentUser.avatar || avatar} alt="Avatar" />
        <h2>{currentUser.username}</h2>
        <p>{currentUser.email}</p>
      </div>

      <div className="info">
        <div className="option">
          <div className="title">
            <span>Chat Settings</span>
            <img src={arrowUp} alt="" />
          </div>
        </div>

        <div className="option">
          <div className="title">
            <span>Privacy & Help</span>
            <img src={arrowUp} alt="" />
          </div>
        </div>

        <div className="option">
          <div className="title">
            <span>Shared Media</span>
            <img src={arrowDown} alt="" />
          </div>

          <div className="photos">
            <div className="photoItem">
              <div className="photoDetails">
                <img src={bg} alt="" />
                <span>photo.png</span>
              </div>
              <img src={download} className="icon" alt="" />
            </div>
          </div>
        </div>

        <button onClick={handelBlock}>
          {isReceiverBlocked ? "Unblock User" : "Block User"}
        </button>

        <button className="logout" onClick={handelLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Detail;