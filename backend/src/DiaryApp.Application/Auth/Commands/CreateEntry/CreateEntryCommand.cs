using MediatR;

namespace DiaryApp.Application.Entries.Commands.CreateEntry;

public record CreateEntryCommand(
    string Title,
    string Content,
    DateOnly EntryDate,
    string? Mood,
    List<Guid>? TagIds
) : IRequest<Guid>;