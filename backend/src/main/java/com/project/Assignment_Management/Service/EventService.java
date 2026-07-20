package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.EventRequestDTO;
import com.project.Assignment_Management.DTO.EventResponseDTO;
import com.project.Assignment_Management.Model.Event;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {
    private final EventRepository eventRepository;
    private final SupabaseStorageService storageService;

    public EventResponseDTO create(EventRequestDTO dto, MultipartFile image, Users creator, boolean bucketPublic) {
        String imageUrl = null;
        String objectPath = null;

        if (image != null && !image.isEmpty()) {
            // Public bucket: store & return public URL
            imageUrl = storageService.uploadEventImage(image);
            // If using private bucket, store objectPath and later sign it.
            // objectPath = "events/<uuid>-originalName.ext";
        }

        Event e = new Event();
        e.setTitle(dto.getTitle());
        e.setDescription(dto.getDescription());
        e.setImageUrl(imageUrl); // or store objectPath for private bucket
        e.setCreatedBy(creator);

        Event saved = eventRepository.save(e);

        return EventResponseDTO.builder()
                .id(saved.getId())
                .title(saved.getTitle())
                .description(saved.getDescription())
                .imageUrl(saved.getImageUrl())
                .createdByName(creator.getName())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    public List<EventResponseDTO> listAllNewestFirst() {
        return eventRepository.findAll().stream()
                .sorted(Comparator.comparing(Event::getCreatedAt).reversed())
                .map(e -> EventResponseDTO.builder()
                        .id(e.getId())
                        .title(e.getTitle())
                        .description(e.getDescription())
                        .imageUrl(e.getImageUrl())
                        .createdByName(e.getCreatedBy() != null ? e.getCreatedBy().getName() : null)
                        .createdAt(e.getCreatedAt())
                        .build()
                ).toList();
    }
    private EventResponseDTO mapToResponse(Event e) {
        return EventResponseDTO.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .imageUrl(e.getImageUrl())
                .createdByName(
                        e.getCreatedBy() != null ? e.getCreatedBy().getName() : null
                )
                .createdAt(e.getCreatedAt())
                .build();
    }


    public EventResponseDTO update(Long eventId, EventRequestDTO payload, MultipartFile image, Users actor) {
        if (actor == null || actor.getRole() != Users.Role.ADMIN) {
            throw new RuntimeException("Forbidden: Admin only");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found with id " + eventId));

        if (payload.getTitle() != null) event.setTitle(payload.getTitle());
        if (payload.getDescription() != null) event.setDescription(payload.getDescription());

        if (image != null && !image.isEmpty()) {
            String newUrl = storageService.uploadEventImage(image);
            event.setImageUrl(newUrl);
        }

        Event saved = eventRepository.save(event);
        return mapToResponse(saved);
    }

    public void delete(Long eventId, Users actor) {
        if (actor == null || actor.getRole() != Users.Role.ADMIN) {
            throw new RuntimeException("Forbidden: Admin only");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found with id " + eventId));

        eventRepository.delete(event);
    }


}
