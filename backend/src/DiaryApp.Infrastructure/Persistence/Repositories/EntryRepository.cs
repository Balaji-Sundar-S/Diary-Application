using DiaryApp.Domain.Entities;
using DiaryApp.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace DiaryApp.Infrastructure.Persistence.Repositories;

public class EntryRepository : IEntryRepository
{
    private readonly AppDbContext _context;

    public EntryRepository(AppDbContext context) => _context = context;

    public async Task<DiaryEntry?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _context.DiaryEntries.FindAsync([id], ct);

    public async Task<DiaryEntry?> GetByIdWithTagsAsync(Guid id, Guid userId, CancellationToken ct = default)
        => await _context.DiaryEntries
            .Include(e => e.Tags)
            .Include(e => e.Attachments)
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId, ct);

    public async Task<IEnumerable<DiaryEntry>> GetAllAsync(CancellationToken ct = default)
        => await _context.DiaryEntries.ToListAsync(ct);

    public async Task<IEnumerable<DiaryEntry>> FindAsync(
        Expression<Func<DiaryEntry, bool>> predicate, CancellationToken ct = default)
        => await _context.DiaryEntries.Where(predicate).ToListAsync(ct);

    public async Task<(IEnumerable<DiaryEntry> Items, int Total)> GetPagedAsync(
        Guid userId, int page, int pageSize,
        DateOnly? from, DateOnly? to, string? mood, Guid? tagId,
        CancellationToken ct = default)
    {
        var query = _context.DiaryEntries
            .Include(e => e.Tags)
            .Where(e => e.UserId == userId)
            .AsQueryable();

        if (from.HasValue) query = query.Where(e => e.EntryDate >= from.Value);
        if (to.HasValue) query = query.Where(e => e.EntryDate <= to.Value);
        if (mood != null) query = query.Where(e => e.Mood == mood);
        if (tagId.HasValue) query = query.Where(e => e.Tags.Any(t => t.Id == tagId.Value));

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(e => e.EntryDate)
            .ThenByDescending(e => e.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public async Task<IEnumerable<(DateOnly Date, int Count)>> GetCalendarDataAsync(
    Guid userId, int year, int month, CancellationToken ct = default)
    {
        var results = await _context.DiaryEntries
            .Where(e => e.UserId == userId
                     && e.EntryDate.Year == year
                     && e.EntryDate.Month == month)
            .GroupBy(e => e.EntryDate)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        return results.Select(x => (x.Date, x.Count));
    }

    public async Task<IEnumerable<DiaryEntry>> SearchAsync(
        Guid userId, string query, CancellationToken ct = default)
    {
        // PostgreSQL ILIKE for case-insensitive search on title
        // For full-text search on content, we search title only since content is encrypted
        return await _context.DiaryEntries
            .Include(e => e.Tags)
            .Where(e => e.UserId == userId && EF.Functions.ILike(e.Title, $"%{query}%"))
            .OrderByDescending(e => e.EntryDate)
            .Take(50)
            .ToListAsync(ct);
    }

    public async Task AddAsync(DiaryEntry entity, CancellationToken ct = default)
        => await _context.DiaryEntries.AddAsync(entity, ct);

    public void Update(DiaryEntry entity) => _context.DiaryEntries.Update(entity);
    public void Remove(DiaryEntry entity) => _context.DiaryEntries.Remove(entity);
    public async Task<int> SaveChangesAsync(CancellationToken ct = default)
        => await _context.SaveChangesAsync(ct);
}