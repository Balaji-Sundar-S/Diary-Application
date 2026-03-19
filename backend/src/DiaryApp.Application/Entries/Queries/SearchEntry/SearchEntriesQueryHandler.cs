using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Queries.SearchEntries;

public class SearchEntriesQueryHandler : IRequestHandler<SearchEntriesQuery, IEnumerable<SearchResultDto>>
{
    private readonly IEntryRepository _entryRepository;
    private readonly ICurrentUserService _currentUser;

    public SearchEntriesQueryHandler(
        IEntryRepository entryRepository,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _currentUser = currentUser;
    }

    public async Task<IEnumerable<SearchResultDto>> Handle(
        SearchEntriesQuery request, CancellationToken ct)
    {
        var entries = await _entryRepository.SearchAsync(
            _currentUser.UserId, request.SearchTerm, ct);

        return entries.Select(e => new SearchResultDto(
            e.Id, e.Title, e.Mood, e.EntryDate,
            e.Tags.Select(t => new SearchTagDto(t.Id, t.Name, t.ColorHex)).ToList()
        ));
    }
}