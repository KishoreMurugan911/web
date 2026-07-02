import React, { useRef, useState } from 'react'

export default function App() {
  const formRef = useRef(null)
  const photoInputRef = useRef(null)
  const incomeProofRef = useRef(null)
  const signatureRef = useRef(null)

  const [photoDataUrl, setPhotoDataUrl] = useState('')
  const [signatureDataUrl, setSignatureDataUrl] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = function (ev) {
        setPhotoDataUrl(ev.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  function handleSignatureChange(e) {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = function (ev) {
        setSignatureDataUrl(ev.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  function validateMealForm() {
    const form = formRef.current
    if (!form.checkValidity()) {
      form.reportValidity()
      return false
    }
    if (!photoInputRef.current.files.length) {
      alert('Please attach the student passport photo before previewing and submitting.')
      return false
    }
    if (!incomeProofRef.current.files.length) {
      alert('Please upload the pay slip / income certificate before previewing and submitting.')
      return false
    }
    if (!signatureRef.current.files.length) {
      alert('Please upload the applicant signature before previewing and submitting.')
      return false
    }
    const mobileValue = form.querySelector('#mobile_no').value.trim()
    if (!/^\d{10}$/.test(mobileValue)) {
      alert('Please enter a valid 10 digit mobile number.')
      form.querySelector('#mobile_no').focus()
      return false
    }
    return true
  }

  function populateModalFields() {
    const get = id => document.getElementById(id)
    get('modal-photo-view').src = photoDataUrl || '#'
    get('p-app-no').innerText = get('app_no').value || 'N/A'
    get('p-name').innerText = get('student_name').value
    get('p-dob').innerText = get('dob_age').value
    get('p-course').innerText = get('course').value
    get('p-department').innerText = get('department').value
    get('p-degree-year').innerText = get('degree_year').value
    get('p-dept-no').innerText = get('dept_number').value
    get('p-perm-addr').innerText = get('permanent_address').value + ' - Pin: ' + get('permanent_pin').value
    get('p-local-addr').innerText = get('local_address').value + ' - Pin: ' + get('local_pin').value
    get('p-land').innerText = get('landline').value || 'N/A'
    get('p-mobile').innerText = get('mobile_no').value
    get('p-parent').innerText = get('parent_details').value
    get('p-employ').innerText = get('employment_type').value
    get('p-income').innerText = Number(get('annual_income').value).toLocaleString('en-IN')
    get('p-dist').innerText = get('distance_km').value
    get('p-prev-id').innerText = get('last_year_id').value || 'N/A'
    get('modal-signature-view').src = signatureDataUrl || '#'
  }

  async function handleConfirmSubmit() {
    if (!validateMealForm()) return
    setSubmitting(true)
    const originalText = 'Confirm & Submit Form'
    const formEl = formRef.current
    const formData = new FormData(formEl)
    try {
      const backendUrl = 'http://127.0.0.1:5000/api/register'
      const res = await fetch(backendUrl, { method: 'POST', body: formData })
      if (!res.ok) {
        let msg = `Server error: ${res.status}`
        try { const j = await res.json(); if (j && j.error) msg = j.error } catch(e){}
        alert(msg)
        return
      }
      const blob = await res.blob()
      const disposition = res.headers.get('content-disposition') || ''
      let filename = 'application.pdf'
      const m = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/)
      if (m) filename = decodeURIComponent(m[1] || m[2])
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('Upload failed: ' + (err.message || err))
    } finally {
      setSubmitting(false)
      setModalOpen(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-amber-200/70 p-6 md:p-8">
      <div className="text-center border-b border-amber-200 pb-6 mb-6 relative flex flex-col items-center">
        <img src="logo_img.png" alt="Ramakrishna Mission Logo" className="h-24 w-24 object-contain mb-3 drop-shadow-sm" />
        <h2 className="text-xl md:text-2xl font-bold text-amber-950 tracking-wide uppercase">Ramakrishna Mission Vidyapith</h2>
        <p className="text-xs md:text-sm text-gray-600 font-medium tracking-wider mt-1">MYLAPORE, CHENNAI - 600 004.</p>
        <h3 className="text-base md:text-lg font-extrabold text-amber-800 bg-amber-100/60 inline-block px-4 py-1.5 rounded-md mt-4 uppercase tracking-wide border border-amber-200">Application for Free Noon Meals ID</h3>
      </div>

      <form id="mealForm" ref={formRef} action="/api/register" method="POST" encType="multipart/form-data" className="space-y-6" onSubmit={e => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="app_no">Application Number (If applicable)</label>
            <input type="text" id="app_no" name="app_no" placeholder="e.g., RKMV-2026-001" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all" />
          </div>
          <div className="flex flex-col items-center">
            <label className="block text-sm font-semibold text-gray-700 mb-2 text-center w-full">Affix Photo *</label>
            <div className="w-28 h-36 border-2 border-gray-300 border-dashed rounded bg-gray-50 hover:bg-gray-100 transition-all relative overflow-hidden group">
              <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer text-center p-2">
                <div id="upload-placeholder" className={`flex flex-col items-center justify-center ${photoDataUrl ? 'hidden' : ''}`}>
                  <svg className="w-6 h-6 mb-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Passport Size</p>
                </div>
                <img id="photo-preview" src={photoDataUrl || '#'} alt="Preview" className={`${photoDataUrl ? '' : 'hidden'} absolute inset-0 w-full h-full object-cover`} />
                <input ref={photoInputRef} type="file" id="student_photo" name="student_photo" accept="image/*" className="hidden" required onChange={handlePhotoChange} />
              </label>
            </div>
          </div>
        </div>

        <hr className="border-gray-200" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="student_name">Name of the Student *</label>
            <input type="text" id="student_name" name="student_name" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="dob_age">Date of Birth & Age *</label>
            <input type="text" id="dob_age" name="dob_age" placeholder="DD/MM/YYYY (e.g., 19 Years)" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="course">Course *</label>
            <select id="course" name="course" required className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select Course</option>
              <option value="B.Sc. Computer Science">B.Sc. Computer Science</option>
              <option value="B.Com">B.Com</option>
              <option value="B.A.">B.A.</option>
              <option value="B.E.">B.E.</option>
              <option value="M.Sc.">M.Sc.</option>
              <option value="M.Com">M.Com</option>
              <option value="M.A.">M.A.</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="department">Department *</label>
            <select id="department" name="department" required className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Commerce">Commerce</option>
              <option value="English">English</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="degree_year">Year of Degree *</label>
            <input type="text" id="degree_year" name="degree_year" placeholder="e.g., 2nd Year" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="dept_number">Department Number *</label>
            <input type="text" id="dept_number" name="dept_number" placeholder="Roll No / Reg No" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="permanent_address">Permanent Address *</label>
            <textarea id="permanent_address" name="permanent_address" rows="3" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none resize-none"></textarea>
            <input type="text" id="permanent_pin" name="permanent_pin" maxLength="6" placeholder="PIN Code" required className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none tracking-widest" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="local_address">Local Address *</label>
            <textarea id="local_address" name="local_address" rows="3" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none resize-none"></textarea>
            <input type="text" id="local_pin" name="local_pin" maxLength="6" placeholder="PIN Code" required className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none tracking-widest" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="landline">Land Line Contact No.</label>
            <input type="tel" id="landline" name="landline" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="mobile_no">Student's and Parents' Mobile No. *</label>
            <input type="tel" id="mobile_no" name="mobile_no" required inputMode="numeric" maxLength="10" placeholder="10 digit mobile" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="parent_details">Name and Occupation of the Parent *</label>
            <input type="text" id="parent_details" name="parent_details" placeholder="Father's Name - Occupation" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="employment_type">Is your parent a Govt employee or Private? *</label>
            <select id="employment_type" name="employment_type" required className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="">Select Sector</option>
              <option value="Government">Government Employee</option>
              <option value="Private">Private Sector</option>
              <option value="Not Applicable">Not Applicable / None</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="annual_income">Annual Income *</label>
            <input type="number" id="annual_income" name="annual_income" placeholder="Amount in ₹" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="income_proof">Enclose Pay Slip / Income Certificate *</label>
            <input ref={incomeProofRef} type="file" id="income_proof" name="income_proof" accept=".pdf,image/*" required className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100 border border-gray-300 rounded-md p-1 bg-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="distance_km">Distance between stay and College (in Km) *</label>
            <input type="number" step="0.1" id="distance_km" name="distance_km" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="last_year_id">Last Year Free Noon Meals ID No. if any</label>
            <input type="text" id="last_year_id" name="last_year_id" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div className="md:col-span-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Student Signature *</label>
            <input ref={signatureRef} type="file" id="applicant_signature" name="applicant_signature" accept="image/*" required className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100 border border-gray-300 rounded-md p-1 bg-white" onChange={handleSignatureChange} />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500 font-medium order-2 sm:order-1">* Verify details carefully before previewing.</p>
          <button type="button" id="reviewBtn" className="w-full sm:w-auto px-8 py-3 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg shadow transition-colors tracking-wide uppercase text-sm order-1 sm:order-2" onClick={() => { if (!validateMealForm()) return; populateModalFields(); setModalOpen(true); }}>
            Review
          </button>
        </div>
      </form>

      {/* Modal */}
      <div id="previewModal" className={`${modalOpen ? '' : 'hidden'} fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4`}>
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-amber-200">
          <div className="bg-amber-800 text-white p-4 font-bold tracking-wide text-center sticky top-0 uppercase text-sm rounded-t-xl">Review Your Registered Information</div>
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start border-b border-gray-100 pb-4">
              <div className="w-24 h-32 border border-gray-300 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                <img id="modal-photo-view" src={photoDataUrl || '#'} alt="Student Passport" className="w-full h-full object-cover" />
              </div>
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
                <p><strong>App No:</strong> <span id="p-app-no"></span></p>
                <p><strong>Student Name:</strong> <span id="p-name" className="font-semibold text-amber-900"></span></p>
                <p><strong>DOB & Age:</strong> <span id="p-dob"></span></p>
                <p><strong>Dept No / Roll:</strong> <span id="p-dept-no"></span></p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
              <div><p><strong>Course:</strong> <span id="p-course"></span></p></div>
              <div><p><strong>Department:</strong> <span id="p-department"></span></p></div>
              <div className="sm:col-span-2"><p><strong>Year of Degree:</strong> <span id="p-degree-year"></span></p></div>
              <div className="border p-2.5 rounded bg-amber-50/30"><p className="font-semibold text-gray-900 mb-1">Permanent Address</p><span id="p-perm-addr"></span></div>
              <div className="border p-2.5 rounded bg-amber-50/30"><p className="font-semibold text-gray-900 mb-1">Local Address</p><span id="p-local-addr"></span></div>
              <p><strong>Mobile Number:</strong> <span id="p-mobile"></span></p>
              <p><strong>Landline:</strong> <span id="p-land"></span></p>
              <p><strong>Parent Details:</strong> <span id="p-parent"></span></p>
              <p><strong>Employment Sector:</strong> <span id="p-employ"></span></p>
              <p><strong>Annual Income:</strong> ₹<span id="p-income"></span></p>
              <p><strong>Distance to College:</strong> <span id="p-dist"></span> Km</p>
              <p><strong>Prev Year ID:</strong> <span id="p-prev-id"></span></p>
            </div>
            <div className="border p-2.5 rounded bg-amber-50/30 text-center">
              <img id="modal-signature-view" src={signatureDataUrl || '#'} alt="Student Signature" className="w-full h-auto max-h-24 object-contain border border-gray-300 rounded" />
              <p className="text-sm font-semibold text-gray-900 mt-2">Student Signature</p>
            </div>
          </div>
          <div className="p-4 bg-gray-50 border-t flex flex-col sm:flex-row gap-3 justify-end rounded-b-xl sticky bottom-0">
            <button type="button" id="closeModalBtn" className="w-full sm:w-auto px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded font-semibold transition-colors text-sm" onClick={() => setModalOpen(false)}>Back to Edit</button>
            <button type="button" id="confirmSubmitBtn" className="w-full sm:w-auto px-6 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded font-bold tracking-wide uppercase text-sm transition-colors" onClick={handleConfirmSubmit} disabled={submitting}>{submitting ? 'Submitting...' : 'Confirm & Submit Form'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
