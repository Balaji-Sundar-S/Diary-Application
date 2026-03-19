using DiaryApp.Domain.Entities;

namespace DiaryApp.Domain.Interfaces;

public interface IEntryRepository : IRepository<DiaryEntry>
{
    Task<DiaryEntry?> GetByIdWithTagsAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task<(IEnumerable<DiaryEntry> Items, int Total)> GetPagedAsync(
        Guid userId, int page, int pageSize,
        DateOnly? from, DateOnly? to,
        string? mood, Guid? tagId,
        CancellationToken ct = default);
    Task<IEnumerable<(DateOnly Date, int Count)>> GetCalendarDataAsync(
        Guid userId, int year, int month, CancellationToken ct = default);
    Task<IEnumerable<DiaryEntry>> SearchAsync(
        Guid userId, string query, CancellationToken ct = default);
}