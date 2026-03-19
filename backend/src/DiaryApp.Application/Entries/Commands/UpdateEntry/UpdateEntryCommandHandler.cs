using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Exceptions;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Commands.UpdateEntry;

public class UpdateEntryCommandHandler : IRequestHandler<UpdateEntryCommand>
{
    private readonly IEntryRepository _entryRepository;
    private readonly IUserRepository _userRepository;
    private readonly ITagRepository _tagRepository;
    private readonly IEncryptionService _encryptionService;
    private readonly ICurrentUserService _currentUser;

    public UpdateEntryCommandHandler(
        IEntryRepository entryRepository,
        IUserRepository userRepository,
        ITagRepository tagRepository,
        IEncryptionService encryptionService,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _userRepository = userRepository;
        _tagRepository = tagRepository;
        _encryptionService = encryptionService;
        _currentUser = currentUser;
    }

    public async Task Handle(UpdateEntryCommand request, CancellationToken ct)
    {
        var entry = await _entryRepository.GetByIdWithTagsAsync(
            request.EntryId, _currentUser.UserId, ct)
            ?? throw new NotFoundException("DiaryEntry", request.EntryId);

        var user = await _userRepository.GetByIdAsync(_currentUser.UserId, ct)
            ?? throw new NotFoundException("User", _currentUser.UserId);

        var encryptedContent = _encryptionService.Encrypt(request.Content, user.EncryptionKeySalt);

        entry.Update(request.Title, encryptedContent, request.Mood, request.EntryDate);

        // Re-sync tags
        entry.Tags.Clear();
        if (request.TagIds?.Any() == true)
        {
            var tags = await _tagRepository.FindAsync(
                t => request.TagIds.Contains(t.Id) && t.UserId == _currentUser.UserId, ct);
            foreach (var tag in tags)
                entry.Tags.Add(tag);
        }

        _entryRepository.Update(entry);
        await _entryRepository.SaveChangesAsync(ct);
    }
}