import { useRef, useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { updateUserStart, updateUserSuccess, updateUserFailure, deleteUserFailure, deleteUserStart, deleteUserSuccess, signOutUserStart } from '../redux/user/userSlice'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'

export default function Profile() {
  const fileRef = useRef(null)
  const { currentUser, loading, error } = useSelector((state) => state.user)
  const [file, setFile] = useState(null)
  const [filePerc, setFilePerc] = useState(0)
  const [fileUploadError, setFileUploadError] = useState(false)
  const [uploadError, setUploadError] = useState(null);
  const [profileImage, setProfileImage] = useState(currentUser.avatar);
  const [formData, setFormData] = useState({})
  const [updateSuccess, setUpdateSuccess] = useState(false)
  const [showListingsError, setShowListingsError] = useState(false)
  const [userListings, setUserListings] = useState([])
  const dispatch = useDispatch()


  function handleFileUpload(file) {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  data.append("cloud_name", import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);

  console.log("Upload Preset:", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  console.log("Cloud Name:", import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);

  const xhr = new XMLHttpRequest();
  xhr.open("POST", `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`);

  xhr.upload.addEventListener("progress", (event) => {
    if (event.lengthComputable) {
      const percentComplete = Math.round((event.loaded / event.total) * 100);
      setProgress(percentComplete);
    }
  });

  xhr.onload = () => {
    if (xhr.status === 200) {
      const response = JSON.parse(xhr.responseText);
      setProfileImage(response.url);
      setFormData({ ...formData, avatar: response.url });
      setUploadError(null);
    } else {
      setUploadError("Upload failed with status: " + xhr.status);
    }
    setProgress(0);
  };

  xhr.onerror = () => {
    setUploadError("An error occurred during the upload.");
    setProgress(0);
  };

  xhr.send(data);
}   


  const handleChange = (e) =>{
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) =>{
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),      
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }

      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true)
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  }

  useEffect(()=>{
    if(file){
      handleFileUpload(file);
    }
  }, [file])

  const handleDeleteUser = async () => {
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if(data.success === false){
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message))
    }
  }

  const handleSignOut = async () =>{
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json()
      if(data.success === false){
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(data.message));
    }
  }

  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser._id}`);
      const data = await res.json();
      if(data.success === false){
        setShowListingsError(true);
        return;
      }

      setUserListings(data);
    } catch (error) {
      setShowListingsError(true);
    }
  }

  const handleListingDelete = async (listingId) => {
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if(data.success === false){
        console.log(data.message);
        return;
      }

      setUserListings((prev) => 
        prev.filter((listing) => listing._id !== listingId));
    } catch (error) {
      console.log(error.message)
    }
  }

  return (
    <div className='p-3 max-w-lg mx-auto'>
      <h1 className='text-3xl font-semibold text-center my-7'>Perfil</h1>
      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <input
          onChange={(e) => setFile(e.target.files[0])}
          type='file'
          ref={fileRef}
          hidden
          accept='image/*'
        />
        <img
          onClick={() => fileRef.current.click()}
          src={formData.avatar || currentUser.avatar}
          alt='profile'
          className='rounded-full h-24 w-24 object-cover cursor-pointer self-center mt-2'
        />
        <p className='text-sm self-center'>
          {fileUploadError ? (
            <span className='text-red-700'>
              Error de carga de imagen (debe ser menos de 2MB)
            </span>
          ) : filePerc > 0 && filePerc < 100 ? (
            <span className='text-slate-700'>{`Cargando ${filePerc}%`}</span>
          ) : filePerc === 100 ? (
            <span className='text-green-700'>Carga Completa!</span>
          ) : (
            ''
          )}
        </p>
        <input
          type='text'
          placeholder='Usuario'
          defaultValue={currentUser.username}
          id='username'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />
        <input
          type='email'
          placeholder='Email'
          defaultValue={currentUser.email}
          id='email'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />
        <input
          type='password'
          placeholder='Clave'
          id='password'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />
        <button disabled={loading} className='bg-slate-700 text-white rounded-lg p-3 uppercase hover:opacity-95 disabled:opacity-80'>
          {loading ? 'Cargando...' : 'Actualizado'}
        </button>
        <Link className='bg-green-700 text-white p-3 rounded-lg
        uppercase text-center hover:opacity-95' to={"/create-listing"}>
        Crear Listado
        </Link>
      </form>
      <div className='flex justify-between mt-5'>
        <span onClick={handleDeleteUser} className='text-red-700 cursor-pointer'>Eliminar Cuenta</span>
        <span onClick={handleSignOut} className='text-red-700 cursor-pointer'>Cerrar Sesión</span>
      </div>

      <p className='text-green-700 mt-5'>{updateSuccess ? 'Usuario actualizado con exito' : ''}</p>
      <button onClick={handleShowListings} className='text-green-700 w-full'>Mostrar Listados</button>
      <p className='text-red-500 mt-5'>{showListingsError ? 'Error al mostrar el listado' : ''}</p>
          
      {userListings && userListings.length > 0 && 
      <div className="flex flex-col gap-4">
        <h1 className='text-center mt-7 text-2xl 
        font-semibold'>Tu Listado</h1>
        {userListings.map((listing) => (
          <div key={listing._id} className="border rounded-lg
          p-3 flex justify-between items-center gap-4">
            <Link to={`/listing/${listing._id}`}>
                <img src={listing.imageUrls[0]} alt="listing cover" 
                className='h-16 w-16 object-contain' />
            </Link>
            <Link className='text-slate-700 font-semibold 
                hover:underline truncate flex-1' to={`/listing/${listing._id}`}>
                <p>{listing.name}</p>
            </Link>
  
            <div className="flex flex-col items-center">
              <button onClick={()=>handleListingDelete(listing._id)} className='text-red-700 uppercase'>Borrar</button>
              <Link to={`/update-listing/${listing._id}`}>
              <button className='text-green-700 uppercase'>Editar</button>
              </Link>
            </div>
          </div>
        ))}
      </div>}
    </div>
  )
}