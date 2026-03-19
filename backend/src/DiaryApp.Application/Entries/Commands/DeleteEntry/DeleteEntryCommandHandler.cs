using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Exceptions;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Commands.DeleteEntry;

public class DeleteEntryCommandHandler : IRequestHandler<DeleteEntryCommand>
{
    private readonly IEntryRepository _entryRepository;
    private readonly ICurrentUserService _currentUser;

    public DeleteEntryCommandHandler(
        IEntryRepository entryRepository,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _currentUser = currentUser;
    }

    public async Task Handle(DeleteEntryCommand request, CancellationToken ct)
    {
        var entry = await _entryRepository.GetByIdWithTagsAsync(
            request.EntryId, _currentUser.UserId, ct)
            ?? throw new NotFoundException("DiaryEntry", request.EntryId);

        entry.SoftDelete();

        _entryRepository.Update(entry);
        await _entryRepository.SaveChangesAsync(ct);
    }
}