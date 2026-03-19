using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Application.Common.Models;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetEntries;

public class GetEntriesQueryHandler : IRequestHandler<GetEntriesQuery, PagedResult<EntryListItemDto>>
{
    private readonly IEntryRepository _entryRepository;
    private readonly ICurrentUserService _currentUser;

    public GetEntriesQueryHandler(IEntryRepository entryRepository, ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _currentUser = currentUser;
    }

    public async Task<PagedResult<EntryListItemDto>> Handle(GetEntriesQuery request, CancellationToken ct)
    {
        var (items, total) = await _entryRepository.GetPagedAsync(
            _currentUser.UserId, request.Page, request.PageSize,
            request.From, request.To, request.Mood, request.TagId, ct);

        var dtos = items.Select(e => new EntryListItemDto(
            e.Id, e.Title, e.Mood, e.EntryDate, e.CreatedAt,
            e.Tags.Select(t => new TagDto(t.Id, t.Name, t.ColorHex)).ToList()
        ));

        return new PagedResult<EntryListItemDto>
        {
            Items = dtos,
            Total = total,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }
}