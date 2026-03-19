using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Entities;
using DiaryApp.Domain.Exceptions;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Commands.CreateEntry;

public class CreateEntryCommandHandler : IRequestHandler<CreateEntryCommand, Guid>
{
    private readonly IEntryRepository _entryRepository;
    private readonly ITagRepository _tagRepository;
    private readonly IUserRepository _userRepository;
    private readonly IEncryptionService _encryptionService;
    private readonly ICurrentUserService _currentUser;

    public CreateEntryCommandHandler(
        IEntryRepository entryRepository,
        ITagRepository tagRepository,
        IUserRepository userRepository,
        IEncryptionService encryptionService,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _tagRepository = tagRepository;
        _userRepository = userRepository;
        _encryptionService = encryptionService;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateEntryCommand request, CancellationToken ct)
    {
        var user = await _userRepository.GetByIdAsync(_currentUser.UserId, ct)
            ?? throw new NotFoundException("User", _currentUser.UserId);

        // Encrypt the diary content using user's personal salt
        var encryptedContent = _encryptionService.Encrypt(request.Content, user.EncryptionKeySalt);

        var entry = DiaryEntry.Create(
            userId: user.Id,
            title: request.Title,
            contentEncrypted: encryptedContent,
            entryDate: request.EntryDate,
            mood: request.Mood);

        // Attach tags (validate they belong to this user)
        if (request.TagIds?.Any() == true)
        {
            foreach (var tagId in request.TagIds)
            {
                if (!await _tagRepository.ExistsForUserAsync(tagId, user.Id, ct))
                    throw new NotFoundException("Tag", tagId);
            }

            var tags = await _tagRepository.FindAsync(t => request.TagIds.Contains(t.Id), ct);
            foreach (var tag in tags)
                entry.Tags.Add(tag);
        }

        await _entryRepository.AddAsync(entry, ct);
        await _entryRepository.SaveChangesAsync(ct);

        return entry.Id;
    }
}