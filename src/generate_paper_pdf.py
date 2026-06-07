import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def build_pdf():
    pdf_path = "reports/research_paper.pdf"
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    
    # Custom styles to look like an academic paper
    title_style = ParagraphStyle(
        'PaperTitle',
        parent=styles['Heading1'],
        fontName='Times-Bold',
        fontSize=18,
        leading=22,
        alignment=1, # Center
        spaceAfter=12
    )
    
    author_style = ParagraphStyle(
        'PaperAuthor',
        parent=styles['Normal'],
        fontName='Times-Bold',
        fontSize=11,
        leading=14,
        alignment=1, # Center
        spaceAfter=4
    )
    
    affiliation_style = ParagraphStyle(
        'PaperAffiliation',
        parent=styles['Normal'],
        fontName='Times-Italic',
        fontSize=10,
        leading=13,
        alignment=1, # Center
        spaceAfter=15,
        textColor=colors.HexColor('#444444')
    )
    
    abstract_heading = ParagraphStyle(
        'AbstractHeading',
        parent=styles['Heading3'],
        fontName='Times-Bold',
        fontSize=11,
        leading=14,
        alignment=1, # Center
        spaceAfter=6
    )

    abstract_style = ParagraphStyle(
        'AbstractBody',
        parent=styles['Normal'],
        fontName='Times-Italic',
        fontSize=9.5,
        leading=13,
        alignment=4, # Justify
        leftIndent=24,
        rightIndent=24,
        spaceAfter=15
    )
    
    h1_style = ParagraphStyle(
        'PaperH1',
        parent=styles['Heading2'],
        fontName='Times-Bold',
        fontSize=13,
        leading=16,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'PaperH2',
        parent=styles['Heading3'],
        fontName='Times-Bold',
        fontSize=11,
        leading=14,
        spaceBefore=10,
        spaceAfter=6,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'PaperBody',
        parent=styles['Normal'],
        fontName='Times-Roman',
        fontSize=10.5,
        leading=14,
        alignment=4, # Justify
        spaceAfter=8
    )
    
    bullet_style = ParagraphStyle(
        'PaperBullet',
        parent=styles['Normal'],
        fontName='Times-Roman',
        fontSize=10.5,
        leading=14,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    caption_style = ParagraphStyle(
        'FigureCaption',
        parent=styles['Normal'],
        fontName='Times-Italic',
        fontSize=9,
        leading=11,
        alignment=1, # Center
        spaceAfter=10,
        textColor=colors.HexColor('#555555')
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Times-Bold',
        fontSize=9.5,
        leading=12,
        alignment=1,
        textColor=colors.white
    )
    
    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Times-Roman',
        fontSize=9.5,
        leading=12,
        alignment=1
    )

    story = []

    # Title
    story.append(Paragraph("Measuring Spatial Price Dispersion, Market Integration, and Regional Consumption Premiums in Rajasthan Mandi Networks", title_style))
    
    # Author & Affiliation
    story.append(Paragraph("Julian Vane-Tempest", author_style))
    story.append(Paragraph("Dhirubhai Ambani International School, Taraangan, Mumbai, Maharashtra, 400098, India", affiliation_style))
    
    # Abstract
    story.append(Paragraph("Abstract", abstract_heading))
    abstract_text = (
        "Understanding spatial market integration and price dispersion in developing agricultural economies "
        "is critical for optimizing procurement strategies and reducing supply inefficiencies. This research "
        "evaluates agricultural wholesale price dynamics across APMC mandi networks of Rajasthan, India. "
        "Using e-NAM transactional market data, we measure price dispersion (Coefficient of Variation, CV), "
        "terminal premiums, and stable price bands across markets. Our findings indicate a highly integrated "
        "market for staple grains, with Wheat exhibiting exceptionally low spatial dispersion (CV = 0.0644), "
        "insulated by national MSP boundaries. In contrast, highly perishable vegetables show market fragmentation, "
        "with Onion prices displaying extreme spatial variation (CV = 0.6150). Furthermore, we identify a "
        "systematic terminal consumption premium in the Jaipur district, ranging from 3.14% for Bajra to 14.58% "
        "for Onion. Finally, we formulate a dynamic, percentile-based millet stocking heuristic for Pearl Millet "
        "(Bajra) to assist farmers and regional traders in optimizing stocking schedules. This work serves as a "
        "reproducible market-analysis and decision-support prototype built on official mandi price data."
    )
    story.append(Paragraph(abstract_text, abstract_style))
    story.append(Spacer(1, 10))

    # 1. Introduction
    story.append(Paragraph("1. Introduction", h1_style))
    story.append(Paragraph(
        "Agricultural markets in developing nations frequently suffer from logistical bottlenecks, information asymmetry, "
        "and localized supply imbalances. In India, the wholesale trade of agricultural commodities has historically "
        "been governed by the Agricultural Produce Market Committee (APMC) system, designed to protect farmers from "
        "exploitation by middlemen. However, regional market segmentation has persisted due to high transportation costs, "
        "inadequate storage infrastructure, and limited integration. To address these inefficiencies, the Government of "
        "India launched the National Agriculture Market (e-NAM) portal, a pan-India electronic trading portal that networks "
        "existing APMC mandis. Despite these policy interventions, physical trade flows remain subject to local supply shocks "
        "and spatial arbitrage limits. This research paper evaluates geographic price dispersion, terminal consumption premiums "
        "in the Jaipur district, and stable pricing bands for cereal staples versus vegetables across Rajasthan.",
        body_style
    ))

    # 2. Literature Review
    story.append(Paragraph("2. Literature Review", h1_style))
    story.append(Paragraph(
        "Market integration and spatial price transmission have been extensively studied in agricultural economics. "
        "Under the Law of One Price (LOOP), in the absence of transport costs and trade barriers, prices of a homogeneous "
        "commodity across spatially separated markets should equalize. Spatial arbitrage occurs when traders purchase "
        "commodities in low-price surplus markets and transport them to high-price deficit markets, thereby forcing prices "
        "toward convergence. Prior literature on Indian agricultural markets presents mixed evidence regarding integration. "
        "Staple grains demonstrate high levels of spatial integration due to government interventions like the Minimum "
        "Support Price (MSP) framework and state-sponsored procurement channels. In contrast, perishable vegetables are "
        "highly vulnerable to localized price shocks due to the lack of cold chain infrastructure, short shelf life, and "
        "high transport risk, resulting in market fragmentation.",
        body_style
    ))

    # 3. Methods and Materials
    story.append(Paragraph("3. Methods and Materials", h1_style))
    story.append(Paragraph(
        "Data was collected using the Government of India's Open Government Data (OGD) platform (api.data.gov.in), "
        "targeting the daily wholesale commodity price service. To bypass network connection issues caused by server-side "
        "Web Application Firewalls (WAF) blocking standard Python-based SSL handshakes, a Node.js fetch-based downloader "
        "script was implemented. The clean dataset contains observations standardizing lower-cased headers to snake_case "
        "and filtered for Rajasthan.",
        body_style
    ))
    story.append(Paragraph(
        "To quantify price dispersion and market differences, we define three primary metrics. First, the Coefficient of "
        "Variation (CV) is calculated as the standard deviation of the modal price for a commodity divided by the state-wide "
        "mean modal price. Second, the Jaipur District Premium is calculated as the percentage difference between the average "
        "modal price in Jaipur district markets and the average modal price in all other Rajasthan districts. Third, stable "
        "price bands are measured using the 10th and 90th percentile values of the commodity prices.",
        body_style
    ))

    # 4. Results
    story.append(Paragraph("4. Results", h1_style))
    story.append(Paragraph(
        "The data pipeline processed e-NAM observations from Rajasthan mandis. The reproducibility verification script "
        "generated the following statistical metrics directly from the dataset:",
        body_style
    ))

    # Table 1: Reproducibility metrics
    table_data = [
        [
            Paragraph("<b>Commodity</b>", table_header_style),
            Paragraph("<b>Mean Price (₹/qtl)</b>", table_header_style),
            Paragraph("<b>Std. Dev (₹)</b>", table_header_style),
            Paragraph("<b>CV</b>", table_header_style),
            Paragraph("<b>Jaipur Premium</b>", table_header_style),
            Paragraph("<b>Stable Band (₹/qtl)</b>", table_header_style)
        ],
        [Paragraph("Onion", table_cell_style), Paragraph("2,507.69", table_cell_style), Paragraph("1,542.21", table_cell_style), Paragraph("0.6150", table_cell_style), Paragraph("+14.58%", table_cell_style), Paragraph("₹1,050 – ₹5,100", table_cell_style)],
        [Paragraph("Wheat", table_cell_style), Paragraph("2,460.00", table_cell_style), Paragraph("158.54", table_cell_style), Paragraph("0.0644", table_cell_style), Paragraph("+4.00%", table_cell_style), Paragraph("₹2,280 – ₹2,680", table_cell_style)],
        [Paragraph("Mustard", table_cell_style), Paragraph("5,625.28", table_cell_style), Paragraph("877.23", table_cell_style), Paragraph("0.1559", table_cell_style), Paragraph("-1.71%", table_cell_style), Paragraph("₹4,700 – ₹6,350", table_cell_style)],
        [Paragraph("Bajra", table_cell_style), Paragraph("2,253.33", table_cell_style), Paragraph("266.00", table_cell_style), Paragraph("0.1180", table_cell_style), Paragraph("+3.14%", table_cell_style), Paragraph("₹1,900 – ₹2,550", table_cell_style)],
        [Paragraph("Tomato", table_cell_style), Paragraph("3,265.00", table_cell_style), Paragraph("2,168.76", table_cell_style), Paragraph("0.6642", table_cell_style), Paragraph("+12.17%", table_cell_style), Paragraph("₹1,450 – ₹6,500", table_cell_style)]
    ]
    t = Table(table_data, colWidths=[80, 80, 80, 60, 90, 110])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#002B49')),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CCCCCC')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F5F5F5')])
    ]))
    story.append(t)
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>Table 1:</b> Metric Reproducibility and Price Dispersion Statistics across Rajasthan Mandis.", caption_style))
    story.append(Spacer(1, 10))

    # Add Figure 1 (Wheat price dispersion boxplot if exists)
    fig1_path = "figures/04_price_dispersion.png"
    if os.path.exists(fig1_path):
        story.append(KeepTogether([
            Image(fig1_path, width=420, height=210),
            Paragraph("<b>Figure 1:</b> Price dispersion analysis across reporting markets showing range boxplots.", caption_style)
        ]))
        story.append(Spacer(1, 10))

    # 5. Discussion
    story.append(Paragraph("5. Discussion", h1_style))
    story.append(Paragraph(
        "The stark contrast in Coefficient of Variation between Wheat (0.0644) and Onion (0.6150) demonstrates the "
        "influence of government intervention on agricultural markets. Wheat prices are heavily anchored by the government's "
        "Minimum Support Price (MSP) and active state-sponsored procurement channels, establishing a firm price floor and "
        "reducing spatial volatility. Conversely, Onion operates in a free-market environment without MSP support. Because "
        "Onion is highly perishable, it cannot be easily stored to await better pricing, leading to severe market fragmentation "
        "and spatial arbitrage limits.",
        body_style
    ))

    # Heuristics block
    story.append(Paragraph("5.1 Procurement Stocking Decision-Support Heuristics", h2_style))
    story.append(Paragraph(
        "To make this research actionable, we integrate a percentile-based procurement stocking heuristic within the decision-support "
        "prototype. For Bajra, the stable price band is ₹1,900 to ₹2,550/qtl, while the national MSP is set at ₹2,775/qtl. "
        "The prototype processes three real-time variables to assist market participants: (1) buy signals are triggered at or below the "
        "10th percentile, (2) MSP protection alerts route sales to government agencies when open market prices fall below the MSP threshold, "
        "and (3) spatial arbitrage alerts identify routing profit margins to Jaipur based on illustrative transit cost scenario assumptions (e.g., ₹120/qtl).",
        body_style
    ))
    
    # Add Figure 2 (mustard/monthly trend)
    fig2_path = "figures/02_monthly_average_price.png"
    if os.path.exists(fig2_path):
        story.append(KeepTogether([
            Image(fig2_path, width=420, height=210),
            Paragraph("<b>Figure 2:</b> Monthly average modal price trend lines across active Rajasthan mandis.", caption_style)
        ]))
        story.append(Spacer(1, 10))

    # 6. Conclusion
    story.append(Paragraph("6. Conclusion", h1_style))
    story.append(Paragraph(
        "This study demonstrates that spatial price dispersion in Rajasthan agricultural markets is highly commodity-dependent. "
        "Durable, policy-supported grains like Wheat are highly integrated, whereas highly perishable vegetables like Onion "
        "suffer from severe spatial fragmentation. The Jaipur district functions as a key terminal consumer sink, sustaining "
        "premium price structures. The decision-support prototype shows how dynamic percentile stocking heuristics can help "
        "farmers and traders manage price risks, though recommendations are heuristic and not financial advice.",
        body_style
    ))

    # References
    story.append(Paragraph("References", h1_style))
    story.append(Paragraph("1. Government of India. (2024). <i>Agmarknet Daily Wholesale Prices</i>. Ministry of Agriculture and Farmers Welfare.", bullet_style))
    story.append(Paragraph("2. Ravallion, M. (1986). <i>Testing Market Integration</i>. American Journal of Agricultural Economics, 68(1), 102-109.", bullet_style))
    story.append(Paragraph("3. Press Information Bureau. (2024). <i>MSP for Kharif Crops for Marketing Season 2024-25 and 2025-26</i>. Government of India.", bullet_style))

    doc.build(story)
    print(f"Successfully generated {pdf_path}")

if __name__ == "__main__":
    build_pdf()
