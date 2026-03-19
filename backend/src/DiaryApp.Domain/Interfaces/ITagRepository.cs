using DiaryApp.Domain.Entities;

namespace DiaryApp.Domain.Interfaces;

public interface ITagRepository : IRepository<Tag>
{
    Task<IEnumerable<Tag>> GetByUserIdAsync(Guid userId, CancellationToken ct = default);
    Task<bool> ExistsForUserAsync(Guid tagId, Guid userId, CancellationToken ct = default);
}