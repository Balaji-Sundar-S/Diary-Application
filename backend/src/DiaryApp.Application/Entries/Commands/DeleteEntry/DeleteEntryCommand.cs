using MediatR;

namespace DiaryApp.Application.Entries.Commands.DeleteEntry;

public record DeleteEntryCommand(Guid EntryId) : IRequest;