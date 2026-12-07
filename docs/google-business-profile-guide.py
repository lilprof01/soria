import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, PageBreak,
)

OUT = sys.argv[1]

PURPLE = colors.HexColor("#4B2A63")
LILAC = colors.HexColor("#C9B3E3")
LILAC_BG = colors.HexColor("#F3ECFA")
WARN_BG = colors.HexColor("#FFF4E0")
WARN = colors.HexColor("#8A5A00")
INK = colors.HexColor("#222222")

base = dict(fontName="Helvetica", textColor=INK)
title = ParagraphStyle("t", fontName="Helvetica-Bold", fontSize=26, leading=31, textColor=PURPLE, spaceAfter=6)
subtitle = ParagraphStyle("st", **base, fontSize=14, leading=20, spaceAfter=4)
h1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=19, leading=24, textColor=PURPLE, spaceBefore=8, spaceAfter=8)
body = ParagraphStyle("b", **base, fontSize=13, leading=19, spaceAfter=6)
small = ParagraphStyle("s", **base, fontSize=11, leading=15)
step_num = ParagraphStyle("n", fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=colors.white, alignment=1)
step_txt = ParagraphStyle("st2", **base, fontSize=13, leading=19)
copy_style = ParagraphStyle("c", fontName="Helvetica-Bold", fontSize=13, leading=18, textColor=PURPLE)
box_txt = ParagraphStyle("bx", **base, fontSize=12.5, leading=18)

W = A4[0] - 36 * mm


def steps(items, start=1):
    rows = []
    for i, text in enumerate(items, start):
        rows.append([Paragraph(str(i), step_num), Paragraph(text, step_txt)])
    t = Table(rows, colWidths=[11 * mm, W - 11 * mm])
    style = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (1, 0), (1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
    ]
    for r in range(len(rows)):
        style.append(("BACKGROUND", (0, r), (0, r), PURPLE))
        style.append(("LINEBELOW", (1, r), (1, r), 0.4, LILAC))
    t.setStyle(TableStyle(style))
    return t


def box(paras, bg=LILAC_BG, border=LILAC):
    t = Table([[paras]], colWidths=[W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX", (0, 0), (-1, -1), 1, border),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    return t


def copy_table(rows):
    data = [[Paragraph(a, small), Paragraph(b, copy_style)] for a, b in rows]
    t = Table(data, colWidths=[42 * mm, W - 42 * mm])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BACKGROUND", (0, 0), (-1, -1), LILAC_BG),
        ("LINEBELOW", (0, 0), (-1, -2), 0.5, colors.white),
        ("BOX", (0, 0), (-1, -1), 1, LILAC),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
    ]))
    return t


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 9)
    canvas.setFillColor(colors.HexColor("#777777"))
    canvas.drawString(18 * mm, 10 * mm, "Soria Beauty Studio  |  Getting on Google Maps")
    canvas.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


s = []

# ---------- Page 1 ----------
s.append(Paragraph("Put Soria Beauty Studio on Google Maps", title))
s.append(Paragraph(
    "A simple guide to setting up your free <b>Google Business Profile</b>. "
    "When it is done, people who search \"lash tech in Sango Ota\" on Google or Google Maps can find you, "
    "see your photos and hours, call you, get directions and leave reviews.", subtitle))
s.append(Spacer(1, 6))
s.append(box([
    Paragraph("<b>Time needed:</b> about 20 minutes to fill it in, then a short video. Google takes a few days to approve it.", box_txt),
    Spacer(1, 4),
    Paragraph("<b>It is free.</b> If anyone calls you asking for money to \"verify\" or \"rank\" your Google profile, it is a scam. Google never calls to ask for money.", box_txt),
]))

s.append(Paragraph("Before you start, have these ready", h1))
s.append(steps([
    "Your phone, charged, with data. You can do everything on your phone.",
    "Your Gmail account: <b>ibuoyeomoseekeomowunmi@gmail.com</b> (the one on the website). "
    "Use this same account forever, so you never lose access to your profile.",
    "<b>A signboard</b> with the name <b>Soria Beauty Studio</b> on it, outside the studio where people can see it. "
    "Google usually asks for a short video, and the video must show your sign. "
    "If you do not have a sign yet, put one up first (a printed banner is fine).",
    "5 to 10 nice, clear photos: the outside of the studio with the sign, the inside, and your work (lashes, brows, nails).",
], start=1))

s.append(PageBreak())

# ---------- Page 2 ----------
s.append(Paragraph("Part 1: Create the profile", h1))
s.append(Paragraph("Tip: copy the words in the purple boxes on page 5 exactly as written, so Google matches your website.", body))
s.append(steps([
    "On your phone, open Chrome and go to <b>business.google.com</b>. Tap <b>Manage now</b> (or <b>Get started</b>) and sign in with your Gmail.",
    "<b>Business name:</b> type <b>Soria Beauty Studio</b>. If Google shows a list of similar names, do not pick any. "
    "Tap \"create a business with this name\".",
    "<b>Business type:</b> if it asks, choose <b>Local store</b> (a place customers visit). Do not choose online-only.",
    "<b>Category:</b> type <b>Eyelash salon</b> and pick it from the list. You will add your other services later.",
    "\"Do you want to add a location customers can visit?\" Tap <b>Yes</b>.",
    "<b>Address:</b> fill it in like page 5. Then Google shows a map: drag the red pin to the exact spot of the studio "
    "and zoom in to check it is right.",
    "\"Do you also serve customers outside this location?\" Tap <b>No</b> (unless you do home service).",
    "<b>Phone:</b> 0810 759 7790. <b>Website:</b> https://www.soria.com.ng",
    "If Google asks about updates or ads, tap <b>Skip</b> or <b>No thanks</b>. You do not need to pay for anything.",
], start=1))

s.append(PageBreak())

# ---------- Page 3 ----------
s.append(Paragraph("Part 2: Verify (prove the studio is real)", h1))
s.append(Paragraph(
    "Google will ask you to prove the business is yours. It chooses the method. Most of the time it asks for a "
    "<b>short video</b>. Sometimes it is a phone call, a text message or an email code instead. Just follow what it shows you.", body))
s.append(Paragraph("<b>If it asks for a video, record it at the studio, in daylight, like this:</b>", body))
s.append(steps([
    "<b>One video, no cuts, no editing.</b> About 30 seconds to 1 minute. Record it straight from the Google screen if you can.",
    "<b>Start outside.</b> Show the road and something people know nearby: Fatgbems filling station, Ijoko Road.",
    "<b>Show your signboard</b> with the name Soria Beauty Studio clearly.",
    "<b>Walk inside</b> and show your work area: the lash bed, your tools, your products.",
    "<b>Show that you are the owner:</b> for example, unlock the studio door with your key, or switch on your equipment.",
], start=1))
s.append(Spacer(1, 6))
s.append(box([
    Paragraph("<b>After you send it:</b> Google checks it, usually within 5 working days, sometimes longer. "
              "You will get an email. While you wait, do not change the name or address, because that can restart the check.",
              ParagraphStyle("w", parent=box_txt, textColor=WARN)),
], bg=WARN_BG, border=colors.HexColor("#E8C27A")))

s.append(PageBreak())

s.append(Paragraph("Part 3: Finish your profile (after it is approved)", h1))
s.append(steps([
    "<b>Hours:</b> Monday to Sunday, 8:00am to 8:00pm.",
    "<b>More categories:</b> tap Edit profile, then Business category, then Add another category. Add <b>Beauty salon</b>, "
    "<b>Nail salon</b> and <b>Permanent make-up clinic</b> (and <b>Beauty school</b> for your training).",
    "<b>Description:</b> paste the text from page 5.",
    "<b>Photos:</b> add your logo, the outside with the sign, the inside, and your best work. Add new photos every month.",
    "<b>Services:</b> add your services and prices, the same as the price list on the website.",
], start=1))

s.append(Paragraph("Please do not", h1))
s.append(steps([
    "Add extra words to the name, like \"Soria Beauty Studio Best Lash Tech Sango Ota\". Google can suspend the profile for that.",
    "Create a second profile for the same studio.",
    "Pay anyone who calls about your Google profile.",
], start=1))

s.append(PageBreak())

# ---------- Page 4 ----------
s.append(Paragraph("Copy and paste these", h1))
s.append(Paragraph("Use these exact words. Google trusts you more when your profile matches your website, Instagram and TikTok.", body))
s.append(copy_table([
    ("Business name", "Soria Beauty Studio"),
    ("Main category", "Eyelash salon"),
    ("Country", "Nigeria"),
    ("Street address", "Fatgbems Filling Station, Ijoko Road"),
    ("City / town", "Sango Ota"),
    ("State", "Ogun"),
    ("Postcode", "Leave empty if you are not sure"),
    ("Phone", "0810 759 7790"),
    ("Website", "https://www.soria.com.ng"),
    ("Hours", "Every day, 8:00am to 8:00pm"),
]))
s.append(Spacer(1, 10))
s.append(Paragraph("<b>Description</b> (paste it in Part 3, step 3):", body))
s.append(box([Paragraph(
    "Soria Beauty Studio is a one-stop beauty studio in Sango Ota for lash extensions, brow artistry, "
    "semi-permanent brows (ombré, microblading and combination), strip lashes, nails, hair and pedicure. "
    "Every set is custom-mapped to your eye shape, from a soft natural look to full volume. "
    "We are beside Fatgbems Filling Station on Ijoko Road, the first filling station after the Sango under-bridge, Jamodam, "
    "and we serve clients from Sango Ota, Ota, Ijoko, Agbado and Ifo. We also run hands-on beauty training. "
    "Open every day, 8am to 8pm, by appointment. Book on our website or on WhatsApp.", box_txt)]))

s.append(PageBreak())

# ---------- Page 5 ----------
s.append(Paragraph("Part 4: Get Google reviews", h1))
s.append(Paragraph("Reviews are what move you up on Google Maps. Ask every happy client.", body))
s.append(steps([
    "Open your profile (search \"Soria Beauty Studio\" on Google while signed in) and tap <b>Ask for reviews</b> (or <b>Share review form</b>). Copy the link.",
    "Send the link on WhatsApp to clients after their appointment. For example: "
    "<i>\"Thank you for coming to Soria! If you loved your lashes, please leave us a quick Google review here: (link)\"</i>",
    "Reply to every review with a short thank you, good or bad.",
    "Never pay for reviews or write them yourself. Google removes them and can hide the profile.",
], start=1))

s.append(Paragraph("Checklist", h1))
checks = [
    "Signboard is up outside the studio",
    "Profile created at business.google.com",
    "Pin is on the exact spot of the studio",
    "Verification video sent",
    "Approved email received from Google",
    "Hours, categories, description, photos and services added",
    "Review link saved and shared with clients",
    "Tell your web developer it is approved, so the website can link to it",
]
def tick():
    t = Table([[""]], colWidths=[5 * mm], rowHeights=[5 * mm])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 1.2, PURPLE)]))
    return t


rows = [[tick(), Paragraph(c, step_txt)] for c in checks]
ct = Table(rows, colWidths=[10 * mm, W - 10 * mm])
ct.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
s.append(ct)
s.append(Spacer(1, 10))
s.append(box([Paragraph("<b>Stuck?</b> Take a screenshot of the screen and send it to your web developer on WhatsApp.", box_txt)]))

doc = SimpleDocTemplate(
    OUT, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=18 * mm, bottomMargin=18 * mm,
    title="Put Soria Beauty Studio on Google Maps", author="Soria Beauty Studio",
)
doc.build(s, onFirstPage=footer, onLaterPages=footer)
print("ok")
