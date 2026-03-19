using DiaryApp.Application.Entries.Commands.CreateEntry;
using DiaryApp.Application.Entries.Commands.DeleteEntry;
using DiaryApp.Application.Entries.Commands.UpdateEntry;
using DiaryApp.Application.Entries.Queries.GetCalendar;
using DiaryApp.Application.Entries.Queries.GetEntries;
using DiaryApp.Application.Entries.Queries.GetEntryById;
using DiaryApp.Application.Entries.Queries.SearchEntries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DiaryApp.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/[controller]")]
public class EntriesController : ControllerBase
{
    private readonly IMediator _mediator;
    public EntriesController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<IActionResult> GetEntries(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] DateOnly? from = null,
        [FromQuery] DateOnly? to = null,
        [FromQuery] string? mood = null,
        [FromQuery] Guid? tagId = null,
        CancellationToken ct = default)
    {
        var result = await _mediator.Send(
            new GetEntriesQuery(page, pageSize, from, to, mood, tagId), ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetEntry(Guid id, CancellationToken ct)
    {
        var result = await _mediator.Send(new GetEntryByIdQuery(id), ct);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateEntry(
        [FromBody] CreateEntryCommand command, CancellationToken ct)
    {
        var id = await _mediator.Send(command, ct);
        return CreatedAtAction(nameof(GetEntry), new { id }, new { id });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateEntry(
        Guid id, [FromBody] UpdateEntryRequest request, CancellationToken ct)
    {
        await _mediator.Send(new UpdateEntryCommand(
            id, request.Title, request.Content,
            request.EntryDate, request.Mood, request.TagIds), ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteEntry(Guid id, CancellationToken ct)
    {
        await _mediator.Send(new DeleteEntryCommand(id), ct);
        return NoContent();
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromQuery] int year, [FromQuery] int month, CancellationToken ct)
    {
        var result = await _mediator.Send(new GetCalendarQuery(year, month), ct);
        return Ok(result);
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search(
        [FromQuery] string q, CancellationToken ct)
    {
        var result = await _mediator.Send(new SearchEntriesQuery(q), ct);
        return Ok(result);
    }
}

public record UpdateEntryRequest(
    string Title, string Content, DateOnly EntryDate,
    string? Mood, List<Guid>? TagIds);