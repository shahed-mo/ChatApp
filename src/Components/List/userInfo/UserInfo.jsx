import React from 'react'
import { useSelector } from 'react-redux'
import './userInfo.css'

import more from '../../../assets/images/more.png'
import video from '../../../assets/images/video.png'
import Edit from '../../../assets/images/Edit.png'
import avatar from '../../../assets/images/avatar.png'

const UserInfo = () => {
  const { currentUser } = useSelector((state) => state.user);

  return (
    <div className='userInfo'>
      <div className="user">
        <img src={currentUser.avatar || avatar} alt="Avatar" />
        <h2>{currentUser.username}</h2>
      </div>

      <div className="icons">
        <img src={more} alt="More" />
        <img src={video} alt="Video" />
        <img src={Edit} alt="Edit" />
      </div>
    </div>
  )
}

export default UserInfo