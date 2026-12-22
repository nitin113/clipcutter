import {useState, useRef} from 'react' 

function Hero() {

  // Selected video ka naam store karenge
  const [videoName, setVideoName] = useState("")

  // Video ka preview URL store karenge
  const [videoURL, setVideoURL] = useState("")
  // Video trimming ke liye start aur end time
const [startTime, setStartTime] = useState(0)
const [endTime, setEndTime] = useState(0)
const videoRef = useRef(null)
// Current video position ko Start Time set karenge
// Video ki current position ko Start Time mein set karna
const setStart = () => {
  if (!videoRef.current) {
    alert("Please upload a video first!")
    return
  }

  const currentTime = Math.floor(videoRef.current.currentTime)
  setStartTime(currentTime)

  console.log("Start Time:", currentTime)
}

// Video ki current position ko End Time mein set karna
const setEnd = () => {
  if (!videoRef.current) {
    alert("Please upload a video first!")
    return
  }

  const currentTime = Math.floor(videoRef.current.currentTime)
  setEndTime(currentTime)

  console.log("End Time:", currentTime)
}
// Start aur End Time se clip ki duration calculate karna
const clipDuration = Math.max(0, endTime - startTime)

  return (
    <section className="flex flex-col items-center text-center py-20 px-6 text-white">

      {/* Main Heading */}
      <h1 className="text-5xl font-bold mb-6">
        Turn Long Videos Into
        <span className="text-purple-500"> Short Clips</span>
      </h1>

      {/* Description */}
      <p className="text-gray-400 text-lg max-w-2xl mb-10">
        Create engaging short videos from your favourite content
        with ClipCutter.
      </p>

      {/* Video Upload Box */}
      <div className="border-2 border-dashed border-purple-500 rounded-2xl p-12 w-full max-w-2xl bg-gray-900">

        <h2 className="text-2xl font-semibold mb-4">
          Upload Your Video
        </h2>

        <p className="text-gray-400 mb-6">
          Select a video from your computer
        </p>

        {/* Video File Input */}
        <input
          type="file"
          accept="video/*"
          className="block w-full text-sm text-gray-300"
          onChange={(event) => {
            const file = event.target.files[0]

            if (file) {
              setVideoName(file.name)

              // Video ka temporary preview URL banayenge
              const url = URL.createObjectURL(file)

              setVideoURL(url)
            }
          }}
        />

        {/* Selected Video Name */}
        {videoName && (
          <p className="text-green-400 mt-4">
            Selected: {videoName}
          </p>
        )}

        {/* Video Preview */}
        {videoURL && (
          <div className="mt-6 w-full">

            <video
              ref={videoRef}
              src={videoURL}
              controls
              className="w-full max-w-xl mx-auto rounded-xl"
/>
              {/* Video Trimming Section */}
  <div className="mt-8 w-full">

  <h2 className="text-2xl font-bold mb-6">
    Trim Your Video ✂️
  </h2>

  <div className="flex justify-center gap-6 flex-wrap">

    {/* Start Time Input */}
    <div>
      <label className="block text-gray-300 mb-2">
        Start Time (Seconds)
      </label>

      <input
        type="number"
        min="0"
        value={startTime}
        onChange={(event) => setStartTime(Number(event.target.value))}
        className="p-3 rounded-lg bg-gray-800 border border-purple-500 text-white w-40"
      />
    </div>

    {/* End Time Input */}
    <div>
      <label className="block text-gray-300 mb-2">
        End Time (Seconds)
      </label>

      <input
        type="number"
        min="0"
        value={endTime}
        onChange={(event) => setEndTime(Number(event.target.value))}
        className="p-3 rounded-lg bg-gray-800 border border-purple-500 text-white w-40"
/>
        {/* Video Player se Time Select karne ke Buttons */}
<div className="flex justify-center gap-4 mt-6 flex-wrap">

  {/* Current position ko Start Time set karega */}
  <button
    onClick={setStart}
    className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg"
  >
    Set Start Time
  </button>

  {/* Current position ko End Time set karega */}
  <button
    onClick={setEnd}
    className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg"
  >
    Set End Time
  </button>
  {/* Clip ki total duration show karna */}
<p className="text-gray-300 mt-6 text-lg">
  Clip Duration:{" "}
  <span className="text-green-400 font-bold">
    {clipDuration} seconds
  </span>
</p>

</div>
    </div>

  </div>
</div>
            

          </div>
        )}

      </div>
    </section>
  )
}

export default Hero