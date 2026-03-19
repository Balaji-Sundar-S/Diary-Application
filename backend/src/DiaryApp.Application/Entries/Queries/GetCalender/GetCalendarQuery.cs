using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetCalendar;

public record GetCalendarQuery(int Year, int Month) : IRequest<IEnumerable<CalendarDayDto>>;

public record CalendarDayDto(DateOnly Date, int Count);