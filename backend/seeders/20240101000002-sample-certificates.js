'use strict';

const JOHN_ID  = 'a1b2c3d4-0002-0002-0002-000000000002';
const SARAH_ID = 'a1b2c3d4-0003-0003-0003-000000000003';

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('certificates', [
      {
        // Certificate 1 — approved, high OCR confidence
        id:                   'cert0001-0001-0001-0001-000000000001',
        user_id:              JOHN_ID,
        file_url:             'https://res.cloudinary.com/demo/image/upload/sample_cert_01.jpg',
        cloudinary_public_id: 'academic-certs/sample_cert_01',
        certificate_id:       'MIT-CS-2022-00147',
        name:                 'John Smith',
        institution:          'Massachusetts Institute of Technology',
        course:               'Bachelor of Science in Computer Science',
        issue_date:           '2022-06-15',
        raw_ocr_text:         'Massachusetts Institute of Technology\nThis certifies that John Smith has successfully completed all requirements for the degree of Bachelor of Science in Computer Science\nAwarded on June 15, 2022\nCertificate ID: MIT-CS-2022-00147',
        ocr_confidence:       94.80,
        status:               'approved',
        is_suspicious:        false,
        fraud_flags:          JSON.stringify([]),
        created_at:           new Date('2024-01-10T09:00:00Z'),
        updated_at:           new Date('2024-01-11T10:00:00Z'),
      },
      {
        // Certificate 2 — approved, high OCR confidence
        id:                   'cert0002-0002-0002-0002-000000000002',
        user_id:              SARAH_ID,
        file_url:             'https://res.cloudinary.com/demo/image/upload/sample_cert_02.jpg',
        cloudinary_public_id: 'academic-certs/sample_cert_02',
        certificate_id:       'HBS-MBA-2023-00512',
        name:                 'Sarah Johnson',
        institution:          'Harvard Business School',
        course:               'Master of Business Administration',
        issue_date:           '2023-05-25',
        raw_ocr_text:         'Harvard Business School\nThis is to certify that Sarah Johnson has fulfilled all requirements for the degree of Master of Business Administration\nConferred May 25, 2023\nCertificate ID: HBS-MBA-2023-00512',
        ocr_confidence:       97.20,
        status:               'approved',
        is_suspicious:        false,
        fraud_flags:          JSON.stringify([]),
        created_at:           new Date('2024-02-05T08:30:00Z'),
        updated_at:           new Date('2024-02-06T09:15:00Z'),
      },
      {
        // Certificate 3 — approved
        id:                   'cert0003-0003-0003-0003-000000000003',
        user_id:              JOHN_ID,
        file_url:             'https://res.cloudinary.com/demo/image/upload/sample_cert_03.jpg',
        cloudinary_public_id: 'academic-certs/sample_cert_03',
        certificate_id:       'JHU-MD-2021-00389',
        name:                 'John Smith',
        institution:          'Johns Hopkins University School of Medicine',
        course:               'Doctor of Medicine',
        issue_date:           '2021-05-20',
        raw_ocr_text:         'Johns Hopkins University School of Medicine\nBe it known that John Smith having satisfactorily completed the course of study has been granted the degree of Doctor of Medicine\nGiven at Baltimore on May 20, 2021\nCertificate ID: JHU-MD-2021-00389',
        ocr_confidence:       91.50,
        status:               'approved',
        is_suspicious:        false,
        fraud_flags:          JSON.stringify([]),
        created_at:           new Date('2024-03-01T11:00:00Z'),
        updated_at:           new Date('2024-03-02T14:00:00Z'),
      },
      {
        // Certificate 4 — pending review
        id:                   'cert0004-0004-0004-0004-000000000004',
        user_id:              SARAH_ID,
        file_url:             'https://res.cloudinary.com/demo/image/upload/sample_cert_04.jpg',
        cloudinary_public_id: 'academic-certs/sample_cert_04',
        certificate_id:       'SU-EE-2022-00763',
        name:                 'Sarah Johnson',
        institution:          'Stanford University',
        course:               'Bachelor of Science in Electrical Engineering',
        issue_date:           '2022-06-12',
        raw_ocr_text:         'Stanford University\nThis certifies that Sarah Johnson has completed all requirements for the degree of Bachelor of Science in Electrical Engineering\nConferred June 12, 2022\nCertificate ID: SU-EE-2022-00763',
        ocr_confidence:       88.30,
        status:               'pending',
        is_suspicious:        false,
        fraud_flags:          JSON.stringify([]),
        created_at:           new Date('2024-04-10T10:00:00Z'),
        updated_at:           new Date('2024-04-10T10:00:00Z'),
      },
      {
        // Certificate 5 — suspicious, low OCR confidence + missing fields flagged
        id:                   'cert0005-0005-0005-0005-000000000005',
        user_id:              JOHN_ID,
        file_url:             'https://res.cloudinary.com/demo/image/upload/sample_cert_05.jpg',
        cloudinary_public_id: 'academic-certs/sample_cert_05',
        certificate_id:       'CMU-DS-2023-00201',
        name:                 'John Smith',
        institution:          'Carnegie Mellon University',
        course:               'Master of Science in Data Science',
        issue_date:           '2023-08-18',
        raw_ocr_text:         'Carnegie Mellon University\nThis certifies completion of Master of Science in Data Science\nDate: August 18 2023\nID: CMU-DS-2023-00201',
        ocr_confidence:       46.70,
        status:               'pending',
        is_suspicious:        true,
        fraud_flags:          JSON.stringify([
          'OCR confidence below threshold (46.70%)',
          'Missing required field: institution name unclear',
        ]),
        created_at:           new Date('2024-04-15T15:00:00Z'),
        updated_at:           new Date('2024-04-15T15:00:00Z'),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('certificates', {
      id: [
        'cert0001-0001-0001-0001-000000000001',
        'cert0002-0002-0002-0002-000000000002',
        'cert0003-0003-0003-0003-000000000003',
        'cert0004-0004-0004-0004-000000000004',
        'cert0005-0005-0005-0005-000000000005',
      ],
    });
  },
};
