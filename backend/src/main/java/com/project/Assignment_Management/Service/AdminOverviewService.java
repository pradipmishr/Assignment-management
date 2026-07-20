package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.AdminOverviewDTO;
import com.project.Assignment_Management.DTO.BatchOverviewDTO;
import com.project.Assignment_Management.Model.UserPrincipal;
import com.project.Assignment_Management.Repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class AdminOverviewService {

    @Autowired
    private UsersRepository usersRepository;

    public AdminOverviewDTO getOverview(UserPrincipal userPrincipal) {
        String username = userPrincipal.getName();

        int totalStudents = usersRepository.countTotalStudents();
        int totalTeachers = usersRepository.countTotalTeachers();
        int totalAdmins = usersRepository.countTotalAdmins();
        List<Object[]> batchData = usersRepository.countStudentsByBatchRaw();

        String[] romanYears = {"I", "II", "III", "IV", "V", "VI", "VII", "VIII"};

        List<BatchOverviewDTO> batchOverview = IntStream.range(0, batchData.size())
                .mapToObj(i -> {
                    Object[] row = batchData.get(i);
                    String batch = row[0].toString();
                    int count = ((Number) row[1]).intValue();
                    return new BatchOverviewDTO(
                            i < romanYears.length ? romanYears[i] : String.valueOf(i + 1),
                            batch,
                            count
                    );
                })
                .collect(Collectors.toList());

        return new AdminOverviewDTO(username, totalStudents, totalTeachers, totalAdmins, batchOverview);
    }

}
