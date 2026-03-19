using DiaryApp.Application.Common.Models;
using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetEntries;

public record GetEntriesQuery(
    int Page = 1,
    int PageSize = 20,
    DateOnly? From = null,
    DateOnly? To = null,
    string? Mood = null,
    Guid? TagId = null
) : IRequest<PagedResult<EntryListItemDto>>;

public record EntryListItemDto(
    Guid Id,
    string Title,
    string? Mood,
    DateOnly EntryDate,
    DateTime CreatedAt,
    List<TagDto> Tags
);

public record TagDto(Guid Id, string Name, string ColorHex);