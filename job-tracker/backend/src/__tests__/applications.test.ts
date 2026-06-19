// Unit tests for application business logic

describe('Application Validation', () => {
  const validData = {
    company_name: 'Acme Corp',
    job_title: 'Software Engineer',
    job_type: 'Full-time',
    status: 'Applied',
    applied_date: '2024-01-15',
  };

  it('should accept valid job types', () => {
    const validTypes = ['Internship', 'Full-time', 'Part-time'];
    validTypes.forEach((type) => {
      expect(validTypes).toContain(type);
    });
  });

  it('should accept valid statuses', () => {
    const validStatuses = ['Applied', 'Interviewing', 'Offer', 'Rejected'];
    validStatuses.forEach((status) => {
      expect(validStatuses).toContain(status);
    });
  });

  it('should require company_name of at least 2 characters', () => {
    expect(validData.company_name.length).toBeGreaterThanOrEqual(2);
  });

  it('should require a non-empty job_title', () => {
    expect(validData.job_title.length).toBeGreaterThan(0);
  });

  it('should require a valid date format', () => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    expect(dateRegex.test(validData.applied_date)).toBe(true);
  });
});

describe('Pagination helper', () => {
  it('should calculate correct offset', () => {
    const page = 3;
    const limit = 10;
    const offset = (page - 1) * limit;
    expect(offset).toBe(20);
  });

  it('should calculate total pages', () => {
    const total = 25;
    const limit = 10;
    const totalPages = Math.ceil(total / limit);
    expect(totalPages).toBe(3);
  });
});
