using MediatR;

namespace DiaryApp.Application.Entries.Queries.SearchEntries;

public record SearchEntriesQuery(string SearchTerm) : IRequest<IEnumerable<SearchResultDto>>;

public record SearchResultDto(
    Guid Id,
    string Title,
    string? Mood,
    DateOnly EntryDate,
    List<SearchTagDto> Tags
);

public record SearchTagDto(Guid Id, string Name, string ColorHex);