import os
from flask import Flask, request, send_file, jsonify, send_from_directory
from flask_cors import CORS
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

app = Flask(__name__)
# Enable CORS so your local HTML file can talk to this server smoothly
CORS(app, resources={r"/api/*": {"origins": "*"}})

UPLOAD_FOLDER = 'uploads'
PDF_FOLDER = 'generated_pdfs'  # Folder where PDFs will be permanently saved

# Automatically create the folders if they don't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(PDF_FOLDER, exist_ok=True)


# Serve the frontend file and local assets so visiting '/' does not produce 404
@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')


@app.route('/<path:filename>')
def serve_file(filename):
    return send_from_directory('.', filename)

@app.route('/api/register', methods=['POST'])
def register_student():
    try:
        # Debug: log incoming content-type and file keys
        print('Request Content-Type:', request.headers.get('Content-Type'))
        print('Request.files keys:', list(request.files.keys()))
        for k in request.files.keys():
            f = request.files.get(k)
            print('File received:', k, 'filename=', getattr(f, 'filename', ''))

        # 1. Grab text data from the incoming form fields
        app_no = request.form.get('app_no', 'N/A')
        student_name = request.form.get('student_name')
        dob_age = request.form.get('dob_age')
        course = request.form.get('course')
        department = request.form.get('department')
        degree_year = request.form.get('degree_year')
        dept_number = request.form.get('dept_number')
        permanent_address = request.form.get('permanent_address')
        permanent_pin = request.form.get('permanent_pin')
        local_address = request.form.get('local_address')
        local_pin = request.form.get('local_pin')
        landline = request.form.get('landline', 'N/A')
        mobile_no = request.form.get('mobile_no')
        parent_details = request.form.get('parent_details')
        employment_type = request.form.get('employment_type')
        annual_income = request.form.get('annual_income')
        distance_km = request.form.get('distance_km')
        last_year_id = request.form.get('last_year_id', 'N/A')

        # 2. Save the Passport Photo into the uploads folder
        photo_file = request.files.get('student_photo')
        photo_path = ""
        # Enforce presence of student photo on the server side
        if not photo_file or getattr(photo_file, 'filename', '') == '':
            return jsonify({"error": "Student photo is required."}), 400
        if photo_file:
            photo_path = os.path.join(UPLOAD_FOLDER, photo_file.filename)
            photo_file.save(photo_path)
            # Double-check file was saved
            if not os.path.exists(photo_path):
                return jsonify({"error": "Student photo could not be saved."}), 500

        # 2b. Save the Applicant Signature into the uploads folder
        signature_file = request.files.get('applicant_signature')
        signature_path = ""
        if signature_file:
            signature_path = os.path.join(UPLOAD_FOLDER, f"signature_{student_name.replace(' ', '_')}.png")
            signature_file.save(signature_path)

        # 3. Define unique filename and destination path for the PDF
        filename = f"Meal_Application_{student_name.replace(' ', '_')}.pdf"
        local_pdf_path = os.path.join(PDF_FOLDER, filename)

        # 4. Generate and compile the PDF design layout
        doc = SimpleDocTemplate(local_pdf_path, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
        story = []
        styles = getSampleStyleSheet()
        
        title_style = ParagraphStyle('TitleStyle', fontName='Helvetica-Bold', fontSize=18, textColor=colors.HexColor('#78350f'), alignment=1)
        sub_title = ParagraphStyle('SubStyle', fontName='Helvetica', fontSize=10, textColor=colors.HexColor('#4b5563'), alignment=1)
        badge_style = ParagraphStyle('BadgeStyle', fontName='Helvetica-Bold', fontSize=12, textColor=colors.HexColor('#7c2d12'), alignment=1)
        label_style = ParagraphStyle('LabelStyle', fontName='Helvetica-Bold', fontSize=11, textColor=colors.HexColor('#1f2937'))
        val_style = ParagraphStyle('ValStyle', fontName='Helvetica', fontSize=11, textColor=colors.HexColor('#374151'))

        # Header: logo at left and title/subtitle centered to the right
        logo_path_local = 'logo_img.png'
        logo_element = None
        if os.path.exists(logo_path_local):
            try:
                logo_element = Image(logo_path_local, width=60, height=60)
            except Exception:
                logo_element = None

        header_text = '<b>RAMAKRISHNA MISSION VIDYAPITH</b><br/>' + \
                      '<font size=10>MYLAPORE, CHENNAI - 600 004.</font><br/><br/>' + \
                      '<u>APPLICATION FOR FREE NOON MEALS ID</u>'
        header_par = Paragraph(header_text, title_style)

        # If logo available, create a two-column table for header; otherwise just add the header paragraph
        if logo_element:
            header_table = Table([[logo_element, header_par]], colWidths=[70, 420])
            header_table.setStyle(TableStyle([
                ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
                ('ALIGN', (1,0), (1,0), 'CENTER'),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            story.append(header_table)
        else:
            story.append(header_par)

        story.append(Spacer(1, 18))

        photo_element = Paragraph("[ No Photo ]", val_style)
        if photo_path and os.path.exists(photo_path):
            photo_element = Image(photo_path, width=95, height=120)

        data_rows = [
            [Paragraph("Application Number", label_style), Paragraph(f":  {app_no}", val_style), photo_element],
            [Paragraph("Name of the Student", label_style), Paragraph(f":  {student_name}", val_style), ""],
            [Paragraph("Date of Birth & Age", label_style), Paragraph(f":  {dob_age}", val_style), ""],
            [Paragraph("Course", label_style), Paragraph(f":  {course}", val_style), ""],
            [Paragraph("Department", label_style), Paragraph(f":  {department}", val_style), ""],
            [Paragraph("Year of Degree", label_style), Paragraph(f":  {degree_year}", val_style), ""],
            [Paragraph("Department Number", label_style), Paragraph(f":  {dept_number}", val_style), ""],
            [Paragraph("Mobile Number", label_style), Paragraph(f":  {mobile_no}", val_style), ""],
            [Paragraph("Landline Number", label_style), Paragraph(f":  {landline}", val_style), ""],
            [Paragraph("Parent Info & Job", label_style), Paragraph(f":  {parent_details}", val_style), ""],
            [Paragraph("Employment Sector", label_style), Paragraph(f":  {employment_type}", val_style), ""],
            [Paragraph("Annual Income", label_style), Paragraph(f":  Rs. {float(annual_income):,.2f}", val_style), ""],
            [Paragraph("Distance to College", label_style), Paragraph(f":  {distance_km} Km", val_style), ""],
            [Paragraph("Last Year ID No.", label_style), Paragraph(f":  {last_year_id}", val_style), ""],
            [Paragraph("Permanent Address", label_style), Paragraph(f":  {permanent_address} (PIN: {permanent_pin})", val_style), ""],
        [Paragraph("Local Address", label_style), Paragraph(f":  {local_address} (PIN: {local_pin})", val_style), ""]
        ]

        table = Table(data_rows, colWidths=[160, 260, 120])
        table.setStyle(TableStyle([
            ('SPAN', (2, 0), (2, 4)),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('ALIGN', (0, 0), (1, -1), 'LEFT'),
            ('ALIGN', (2, 0), (2, 4), 'CENTER'),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(table)
        story.append(Spacer(1, 40))

        # Create signature elements with student signature if available
        student_sig_element = Paragraph("Student Signature", label_style)
        if signature_path and os.path.exists(signature_path):
            student_sig_element = Image(signature_path, width=100, height=50)

        # Show signature image on the first row and the labels on the second row
        sig_data = [
            [Paragraph("", label_style), student_sig_element, Paragraph("", label_style)],
            [Paragraph("Coordinator Signature", label_style), Paragraph("Student Signature", label_style), Paragraph("Secretary Signature", label_style)]
        ]
        sig_table = Table(sig_data, colWidths=[180, 180, 180])
        sig_table.setStyle(TableStyle([
            ('FONTNAME', (0,0), (-1,-1), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('VALIGN', (0,0), (-1,0), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,0), 8)
        ]))
        story.append(sig_table)

        # Build and write the PDF directly into your 'generated_pdfs' folder
        doc.build(story)

        # 5. Push the compiled PDF document back to the mobile browser for download
        return send_file(local_pdf_path, as_attachment=True, download_name=filename, mimetype='application/pdf')

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)