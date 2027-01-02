import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

function Hero() {

// Selected video ka naam
const [videoName, setVideoName] = useState("")

// Video preview URL
const [videoURL, setVideoURL] = useState("")

// Upload status
const [uploadStatus, setUploadStatus] = useState("")

// Backend uploaded video filename
const [uploadedFilename, setUploadedFilename] = useState("")

// User ki created clips
const [createdClips, setCreatedClips] = useState([])

// Selected clip
const [selectedClip, setSelectedClip] = useState("")

// Currently editing clip
const [editingClip, setEditingClip] = useState(null)

// Start aur End Time
const [startTime, setStartTime] = useState(0)
const [endTime, setEndTime] = useState(0)

// Video upload progress percentage
const [uploadProgress, setUploadProgress] = useState(0)

// Video upload loading state
const [isUploading, setIsUploading] = useState(false)

// Video player reference
const videoRef = useRef(null)
  // ======================================
  // FETCH CLIP HISTORY FROM MONGODB
  // ======================================

  useEffect(() => {

    const fetchMyClips = async () => {

      try {

        const token = localStorage.getItem("token")

        if (!token) return

        const response = await axios.get(
          "http://localhost:5000/api/videos/my-clips",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        setCreatedClips(response.data.clips)

        if (response.data.clips.length > 0) {
          setSelectedClip(response.data.clips[0].filename)
        }

      } catch (error) {

        console.log("Clip History Error:", error)

      }

    }

    fetchMyClips()

  }, [])


  // ======================================
  // RESTORE UPLOADED VIDEO AFTER REFRESH
  // ======================================

  useEffect(() => {

    let videoObjectURL = ""

    const restoreMyVideo = async () => {

      try {

        // Login token lena
        const token = localStorage.getItem("token")

        if (!token) return

        // MongoDB se video ki details fetch karna
        const response = await axios.get(
          "http://localhost:5000/api/videos/my-video",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const video = response.data.video

        // Video ka actual file fetch karna
        const videoResponse = await axios.get(
          "http://localhost:5000/api/videos/stream",
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            responseType: "blob"
          }
        )

        // Browser mein video URL create karna
        videoObjectURL = URL.createObjectURL(
          new Blob([videoResponse.data], {
            type: video.mimetype
          })
        )

        // Video ki details state mein save karna
        setVideoName(video.originalName)

        setUploadedFilename(video.filename)

        setVideoURL(videoObjectURL)

        setStartTime(0)

        setEndTime(0)

        setUploadStatus("Previous video restored successfully! ✅")

      } catch (error) {

        // First time video upload nahi hui toh normal hai
        if (error.response?.status !== 404) {
          console.log("Video Restore Error:", error)
        }

      }

    }

    restoreMyVideo()

    // Component remove hone par memory cleanup
    return () => {

      if (videoObjectURL) {
        URL.revokeObjectURL(videoObjectURL)
      }

    }

  }, [])


  // ======================================
  // UPLOAD VIDEO TO BACKEND
  // ======================================

  const uploadVideo = async (file) => {

    console.log("UPLOAD FUNCTION STARTED")

    try {

      // Login token lena
      const token = localStorage.getItem("token")

      // Agar user login nahi hai
      if (!token) {

        setUploadStatus("Please login first to upload a video!")

        return
      }
// Nayi video upload hone par purani clips clear karna
setCreatedClips([])
setSelectedClip("")
      // Upload start
      setIsUploading(true)

      setUploadProgress(0)

      setUploadStatus("Uploading video...")

      // FormData create karna
      const formData = new FormData()

      formData.append("video", file)

      // Backend par video upload karna
      const response = await axios.post(
        "http://localhost:5000/api/videos/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },

          // Upload progress track karna
          onUploadProgress: (progressEvent) => {

            if (progressEvent.total) {

              const percent = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              )

              setUploadProgress(percent)

            }

          }
        }
      )

      console.log("Upload API Response:", response.data)

      // Upload successful
      setUploadProgress(100)

      setUploadedFilename(response.data.video.filename)

      setUploadStatus("Video uploaded successfully! ✅")

    } catch (error) {

      console.log("Upload Error:", error)

      console.log("Upload Error Details:", error.message)

      setUploadedFilename("")

      setUploadStatus(
        error.response?.data?.message || "Video upload failed!"
      )

    } 
       finally{
      // Upload process complete
      setIsUploading(false)

    }
  }


  // ======================================
  // SET START TIME
  // ======================================

  const setStart = () => {

    if (!videoRef.current) {
      alert("Please upload a video first!")
      return
    }

    const currentTime = Math.floor(videoRef.current.currentTime)

    setStartTime(currentTime)

  }


  // ======================================
  // SET END TIME
  // ======================================

  const setEnd = () => {

    if (!videoRef.current) {
      alert("Please upload a video first!")
      return
    }

    const currentTime = Math.floor(videoRef.current.currentTime)

    setEndTime(currentTime)

  }


  // Calculate clip duration
  const clipDuration = Math.max(0, endTime - startTime)


  // ======================================
  // CREATE VIDEO CLIP USING FFMPEG
  // ======================================

  const handleCreateClip = async () => {

    if (!uploadedFilename || isUploading) {

      alert("Please upload a video first!")

      return
    }

    if (endTime <= startTime || startTime < 0) {

      alert("Please enter valid Start and End Time!")

      return
    }

    try {

      const token = localStorage.getItem("token")

      setUploadStatus("Creating your clip... Please wait 🎬")

      const response = await axios.post(
        "http://localhost:5000/api/videos/trim",
        {
          filename: uploadedFilename,
          startTime: startTime,
          endTime: endTime
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setUploadStatus("Your clip has been created successfully! ✅")

      // Nayi clip list mein add karna
      setCreatedClips((previousClips) => [
        ...previousClips,
        response.data.clip
      ])

      // Nayi clip automatically select karna
      setSelectedClip(response.data.clip.filename)

      console.log("Generated Clip:", response.data)

      alert("Your video clip has been created successfully!")

    } catch (error) {

      console.log("Clip Creation Error:", error)

      setUploadStatus(
        error.response?.data?.message || "Clip creation failed!"
      )

    }

  }
  // ======================================
// EDIT EXISTING CLIP
// ======================================

const handleEditClip = (clip) => {

  // Selected clip ko editing mode mein set karna
  setEditingClip(clip)

  // Clip ka previous Start Time set karna
  setStartTime(clip.startTime || 0)

  // Clip ka previous End Time set karna
  setEndTime(clip.endTime || 0)

  // Editing status show karna
  setUploadStatus("Editing your selected clip ✏️")

  // Console mein selected clip check karna
  console.log("Editing Clip:", clip)
}
  // ======================================
// SAVE EDITED CLIP
// ======================================

const handleSaveEditedClip = async () => {

  // Check karna ki clip editing mode mein hai
  if (!editingClip) {
    alert("Please select a clip to edit!")
    return
  }

  // Start aur End Time validate karna
  if (startTime < 0 || endTime <= startTime) {
    alert("Please enter valid Start and End Time!")
    return
  }

  try {

    const token = localStorage.getItem("token")

    setUploadStatus("Updating your clip... Please wait 🎬")

    // Backend Edit API call
    const response = await axios.put(
      `http://localhost:5000/api/videos/clips/${editingClip._id}`,
      {
        startTime: startTime,
        endTime: endTime
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    // Updated clip list mein replace karna
    setCreatedClips((previousClips) =>
      previousClips.map((clip) =>
        clip._id === editingClip._id
          ? { ...clip, ...response.data.clip }
          : clip
      )
    )

    // Updated clip select karna
    setSelectedClip(response.data.clip.filename)

    // Editing mode band karna
    setEditingClip(null)

    setUploadStatus("Clip updated successfully! ✅")

    alert("Your clip has been updated successfully!")

  } catch (error) {

    console.log("Edit Clip Error:", error)

    setUploadStatus(
      error.response?.data?.message || "Clip editing failed!"
    )

  }

}




  // ======================================
  // DOWNLOAD CREATED VIDEO CLIP
  // ======================================

  const handleDownloadClip = async () => {

    try {

      const token = localStorage.getItem("token")

      const response = await axios.get(
        `http://localhost:5000/api/videos/download/${selectedClip}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          responseType: "blob"
        }
      )

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      )

      const link = document.createElement("a")

      link.href = url

      link.download = selectedClip

      document.body.appendChild(link)

      link.click()

      link.remove()

      window.URL.revokeObjectURL(url)

    } catch (error) {

      console.log("Download Error:", error)

      alert("Video download failed!")

    }

  }
  // ======================================
// DELETE INDIVIDUAL CLIP
// ======================================

const handleDeleteClip = async (clip) => {

  // User se confirmation lena
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this clip?"
  )

  if (!confirmDelete) {
    return
  }

  try {

    const token = localStorage.getItem("token")

    // Backend Delete API call
    await axios.delete(
      `http://localhost:5000/api/videos/clips/${clip._id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    // Deleted clip ko list se remove karna
    setCreatedClips((previousClips) =>
      previousClips.filter(
        (item) => item._id !== clip._id
      )
    )

    // Agar deleted clip selected thi
    if (selectedClip === clip.filename) {
      setSelectedClip("")
    }

    setUploadStatus("Clip deleted successfully! 🗑️")

  } catch (error) {

    console.log("Delete Clip Error:", error)

    setUploadStatus(
      error.response?.data?.message || "Clip deletion failed!"
    )

  }

}


  // ======================================
  // MAIN WEBSITE UI
  // ======================================

  return (

    <section className="flex flex-col items-center text-center py-20 px-6 text-white">

      {/* Main Heading */}

      <h1 className="text-5xl font-bold mb-6">

        Turn Long Videos Into

        <span className="text-purple-500">
          {" "}Short Clips
        </span>

      </h1>


      {/* Description */}

      <p className="text-gray-400 text-lg max-w-2xl mb-10">

        Create engaging short videos from your favourite content
        with ClipCutter.

      </p>


      {/* ================================== */}
      {/* VIDEO UPLOAD BOX */}
      {/* ================================== */}

      <div className="border-2 border-dashed border-purple-500 rounded-2xl p-12 w-full max-w-3xl bg-gray-900 text-center">

        <h2 className="text-2xl font-semibold mb-4 text-white">

          Upload Your Video

        </h2>


        <p className="text-gray-400 mb-8">

          Select a video from your computer to start creating clips.

        </p>


        {/* Hidden File Input */}

        <input
          type="file"
          accept="video/*"
          id="videoUpload"
          className="hidden"

          onChange={(event) => {

            const file = event.target.files[0]

            if (file) {

              // Login token check karna
              const token = localStorage.getItem("token")

              // Agar user login nahi hai
              if (!token) {

                setVideoName("")

                setUploadedFilename("")

                setVideoURL("")

                setUploadStatus("Please login first to upload a video!")

                event.target.value = ""

                return
              }

              // Login hone par video select karna
              setVideoName(file.name)

              setUploadedFilename("")

              setUploadStatus("")

              // Upload progress reset
              setUploadProgress(0)

              // Local video preview
              const url = URL.createObjectURL(file)

              setVideoURL(url)

              setStartTime(0)

              setEndTime(0)

              // Backend par video upload
              uploadVideo(file)

            }

          }}

        />


        {/* Custom Choose Video Button */}

        <label
          htmlFor="videoUpload"
          className="inline-block cursor-pointer bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 py-3 rounded-xl transition duration-300 shadow-lg shadow-purple-500/20"
        >

          Choose Video

        </label>


        {/* Supported Formats */}

        <p className="text-gray-500 text-sm mt-5">

          Supported formats: MP4, MOV, AVI, MKV

        </p>


        {/* Selected Video Name */}

        {videoName && (

          <p className="text-purple-400 mt-5 font-medium break-all">

            Selected: {videoName}

          </p>

        )}


        {/* ================================== */}
        {/* VIDEO UPLOAD STATUS */}
        {/* ================================== */}

        {uploadStatus && (

          <p className={`mt-3 font-medium ${
            uploadStatus.toLowerCase().includes("failed") ||
            uploadStatus.toLowerCase().includes("error")
              ? "text-red-400"
              : "text-green-400"
          }`}>

            {uploadStatus}

          </p>

        )}


        {/* ================================== */}
        {/* UPLOAD PROGRESS BAR */}
        {/* ================================== */}

        {isUploading && (

          <div className="mt-4 w-full">

            <p className="text-sm text-purple-400 mb-2">

              Uploading: {uploadProgress}%

            </p>


            {/* Progress Bar */}

            <div className="w-full bg-gray-700 rounded-full h-2">

              <div
                className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>

            </div>

          </div>

        )}


        {/* ================================== */}
        {/* VIDEO PREVIEW */}
        {/* ================================== */}

        {videoURL && (

          <div className="mt-6 w-full">

            <video
              ref={videoRef}
              src={videoURL}
              controls
              className="w-full max-w-xl mx-auto rounded-xl"
            />
            {/* Delete Video Button */}
<button
    onClick={async () => {

        // Delete karne se pehle confirmation
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this video and all its clips?"
        );

        if (!confirmDelete) return;

        try {

            const token = localStorage.getItem("token");

            // Backend Delete API call
            const response = await axios.delete(
                "http://localhost:5000/api/videos/my-video",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Frontend se video details clear karna
            setVideoName("");
            setUploadedFilename("");
            setVideoURL("");
            setCreatedClips([]);
            setSelectedClip("");
            setStartTime(0);
            setEndTime(0);
            setUploadStatus("Video deleted successfully! ✅");

            // File input reset
            document.getElementById("videoUpload").value = "";

        } catch (error) {

            console.log("Delete Video Error:", error);

            setUploadStatus(
                error.response?.data?.message || "Video deletion failed!"
            );

        }

    }}
    className="mt-5 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition"
>
    Delete Video
</button>
{/* ================================== */}
{/* VIDEO TRIMMING SECTION */}
{/* ================================== */}

<div className="mt-8 w-full">

  {/* Heading */}
  <h2 className="text-2xl font-bold mb-8">
    Trim Your Video ✂️
  </h2>


  {/* ================================== */}
  {/* START AND END TIME */}
  {/* ================================== */}

  <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">

    {/* START TIME */}
    <div className="flex flex-col items-center gap-4">

      <label className="text-gray-300">
        Start Time (Seconds)
      </label>

      <input
        type="number"
        min="0"
        value={startTime}
        onChange={(event) =>
          setStartTime(Number(event.target.value))
        }
        className="w-full p-3 rounded-lg bg-gray-800 border border-purple-500 text-white"
      />

      <button
        onClick={setStart}
        className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition"
      >
        Set Start Time
      </button>

    </div>


    {/* END TIME */}
    <div className="flex flex-col items-center gap-4">

      <label className="text-gray-300">
        End Time (Seconds)
      </label>

      <input
        type="number"
        min="0"
        value={endTime}
        onChange={(event) =>
          setEndTime(Number(event.target.value))
        }
        className="w-full p-3 rounded-lg bg-gray-800 border border-purple-500 text-white"
      />

      <button
        onClick={setEnd}
        className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition"
      >
        Set End Time
      </button>

    </div>

  </div>


  {/* ================================== */}
  {/* CLIP DURATION AND CREATE CLIP */}
  {/* ================================== */}

  <div className="flex flex-col items-center gap-5 mt-10">

    {/* Clip Duration */}
    <p className="text-gray-300 text-lg text-center">

      Clip Duration:

      <span className="text-green-400 font-bold">
        {" "}{clipDuration} seconds
      </span>

    </p>


    {/* CREATE CLIP BUTTON */}
    <button
  onClick={editingClip ? handleSaveEditedClip : handleCreateClip}
  disabled={!uploadedFilename || isUploading}
  className={`px-10 py-3 ${
    editingClip
      ? "bg-blue-600 hover:bg-blue-700"
      : "bg-green-500 hover:bg-green-600"
  } disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition`}
>
  {isUploading
    ? "Please Wait..."
    : editingClip
      ? "Save Edited Clip ✏️"
      : uploadedFilename
        ? "Create Clip"
        : "Upload Video First"
  }
  {/* CANCEL EDIT BUTTON */}

{editingClip && (

  <button
    onClick={() => {

      // Editing mode cancel karna
      setEditingClip(null)

      // Time reset karna
      setStartTime(0)
      setEndTime(0)

      // Status clear karna
      setUploadStatus("Editing cancelled!")

    }}
    className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition"
  >
    Cancel Edit ❌
  </button>

)}
</button>

  </div>


  {/* ================================== */}
  {/* CREATED CLIPS LIST */}
  {/* ================================== */}

  {createdClips.length > 0 && (

    <div className="mt-6 w-full max-w-md mx-auto bg-gray-900 p-5 rounded-xl border border-gray-700">

      {/* Heading */}
      <h2 className="text-xl font-bold text-white mb-4">
        Your Created Clips 🎬
      </h2>


      {/* All Created Clips */}
      {createdClips.map((clip, index) => (

        <div
          key={clip.filename}
          className="flex items-center justify-between gap-3 p-3 mb-3 bg-gray-800 rounded-lg"
        >

          {/* Select Clip */}
          <label className="flex items-center gap-3 text-white cursor-pointer">

            <input
              type="radio"
              name="selectedClip"
              value={clip.filename}
              checked={selectedClip === clip.filename}
              onChange={() => setSelectedClip(clip.filename)}
            />

            <span>
              Clip {index + 1}
            </span>

          </label>


          {/* Duration */}
          <span className="text-sm text-gray-400">
            {clip.duration} sec
          </span>


          {/* Edit Button */}
          <button
  onClick={() => handleEditClip(clip)}
  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition"
>
  Edit ✏️
</button>
{/* DELETE CLIP BUTTON */}

<button
  onClick={() => handleDeleteClip(clip)}
  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition"
>
  Delete 🗑️
</button>

        </div>

      ))}


      {/* DOWNLOAD SELECTED CLIP */}
      <button
        onClick={handleDownloadClip}
        disabled={!selectedClip}
        className="w-full mt-2 px-5 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition"
      >
        Download Selected Clip ⬇️
      </button>

    </div>

  )}

</div>

</div>

)}

</div>

</section>

)

}

export default Hero