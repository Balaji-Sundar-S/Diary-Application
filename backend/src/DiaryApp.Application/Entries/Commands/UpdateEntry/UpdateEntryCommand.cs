using MediatR;

namespace DiaryApp.Application.Entries.Commands.UpdateEntry;

public record UpdateEntryCommand(
    Guid EntryId,
    string Title,
    string Content,
    DateOnly EntryDate,
    string? Mood,
    List<Guid>? TagIds
) : IRequest;