using DiaryApp.Domain.Entities;
using DiaryApp.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace DiaryApp.Infrastructure.Persistence.Repositories;

public class TagRepository : ITagRepository
{
    private readonly AppDbContext _context;

    public TagRepository(AppDbContext context) => _context = context;

    public async Task<Tag?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _context.Tags.FindAsync([id], ct);

    public async Task<IEnumerable<Tag>> GetAllAsync(CancellationToken ct = default)
        => await _context.Tags.ToListAsync(ct);

    public async Task<IEnumerable<Tag>> FindAsync(
        Expression<Func<Tag, bool>> predicate, CancellationToken ct = default)
        => await _context.Tags.Where(predicate).ToListAsync(ct);

    public async Task<IEnumerable<Tag>> GetByUserIdAsync(
        Guid userId, CancellationToken ct = default)
        => await _context.Tags
            .Where(t => t.UserId == userId)
            .OrderBy(t => t.Name)
            .ToListAsync(ct);

    public async Task<bool> ExistsForUserAsync(
        Guid tagId, Guid userId, CancellationToken ct = default)
        => await _context.Tags
            .AnyAsync(t => t.Id == tagId && t.UserId == userId, ct);

    public async Task AddAsync(Tag entity, CancellationToken ct = default)
        => await _context.Tags.AddAsync(entity, ct);

    public void Update(Tag entity) => _context.Tags.Update(entity);

    public void Remove(Tag entity) => _context.Tags.Remove(entity);

    public async Task<int> SaveChangesAsync(CancellationToken ct = default)
        => await _context.SaveChangesAsync(ct);
}