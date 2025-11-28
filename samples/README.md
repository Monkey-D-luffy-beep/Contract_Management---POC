# Sample SOW Documents

This folder contains sample Statement of Work (SOW) documents in markdown format.
To test PDF upload functionality, convert these to PDF using:

1. **VS Code**: Install "Markdown PDF" extension, then right-click → "Markdown PDF: Export (pdf)"
2. **Online**: Use https://www.markdowntopdf.com/
3. **Command line**: `pandoc SOW_001.md -o SOW_001.pdf`

## Sample Documents

| File | Client | Description |
|------|--------|-------------|
| SOW_001_XYZ_Corp.md | XYZ Corp | 6-month engagement, UX/UI + Backend |
| SOW_002_ABC_Tech.md | ABC Tech | 3-month engagement, Full Stack |
| SOW_003_Acme_Inc.md | Acme Inc | 12-month engagement, Enterprise |
| SOW_004_XYZ_Corp_Renewal.md | XYZ Corp | Renewal of SOW_001 with rate changes |
| SOW_005_StartUp_Labs.md | StartUp Labs | Short-term 3-month engagement |

## Testing Scenarios

1. **Basic Upload**: Upload SOW_001 and verify extraction
2. **Comparison**: Compare SOW_001 vs SOW_004 (same client, different rates)
3. **Renewal Alert**: SOW_005 has near expiration date
4. **Multi-Rate**: SOW_003 has multiple profiles with different rates
