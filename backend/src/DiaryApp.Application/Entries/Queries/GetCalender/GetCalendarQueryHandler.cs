using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetCalendar;

public class GetCalendarQueryHandler : IRequestHandler<GetCalendarQuery, IEnumerable<CalendarDayDto>>
{
    private readonly IEntryRepository _entryRepository;
    private readonly ICurrentUserService _currentUser;

    public GetCalendarQueryHandler(
        IEntryRepository entryRepository,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _currentUser = currentUser;
    }

    public async Task<IEnumerable<CalendarDayDto>> Handle(
        GetCalendarQuery request, CancellationToken ct)
    {
        var data = await _entryRepository.GetCalendarDataAsync(
            _currentUser.UserId, request.Year, request.Month, ct);

        return data.Select(x => new CalendarDayDto(x.Date, x.Count));
    }
}