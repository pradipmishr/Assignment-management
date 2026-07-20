
import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
} from "@mui/material";
import type { Teacher } from "../../store/Admin/teacher";
import { createTeacherSchema, updateTeacherSchema } from "../../validation";
import { BIM_COURSES, ROLE_OPTIONS } from "../const";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Teacher) => void;
  initialData?: Teacher | null;
}

const TeacherFormDialog: React.FC<Props> = ({
  open,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [formData, setFormData] = useState<Teacher>({
    name: "",
    email: "",
    username: "",
    password: "",
    teacherRole: "",
    courseCodes: [],
    totalSubjects: undefined,
  });

  const [semesters, setSemesters] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load initial data
  useEffect(() => {
    setFormData(
      initialData || {
        name: "",
        email: "",
        username: "",
        password: "",
        teacherRole: "",
        courseCodes: [],
        totalSubjects: undefined,
      }
    );

    // Detect semesters based on initialData courses
    if (initialData?.courseCodes?.length) {
      const detectedSemesters = Object.keys(BIM_COURSES).filter((sem) =>
        initialData.courseCodes!.some((code) =>
          BIM_COURSES[sem as keyof typeof BIM_COURSES].some(
            (c) => c.value === code
          )
        )
      );
      setSemesters(detectedSemesters);
    } else {
      setSemesters([]);
    }

    setErrors({});
  }, [initialData, open]);

  // Compute subjects available based on selected semesters
  const availableSubjects = useMemo(() => {
    return semesters.flatMap(
      (sem) => BIM_COURSES[sem as keyof typeof BIM_COURSES]
    );
  }, [semesters]);

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>
  ) => {
    const { name, value } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name!]: value,
    }));
  };

  // Update totalSubjects when subjectCodes change
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      totalSubjects: prev.courseCodes?.length || 0,
    }));
  }, [formData.courseCodes]);

  // Handle form submission
  const handleSubmit = () => {
    const schema = initialData ? updateTeacherSchema : createTeacherSchema;
    const validation = schema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      Object.entries(validation.error.flatten().fieldErrors).forEach(
        ([key, val]) => (fieldErrors[key] = val?.[0] || "")
      );
      setErrors(fieldErrors);
      return;
    }

    const submitData = { ...formData };
    if (!submitData.password && initialData) delete submitData.password;
    if (initialData?.id) submitData.id = initialData.id;

    onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? "Edit Teacher" : "Add Teacher"}</DialogTitle>

      <DialogContent dividers>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
          />

          <TextField
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
          />

          <TextField
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            error={!!errors.username}
            helperText={errors.username}
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required={!initialData}
            error={!!errors.password}
            helperText={errors.password}
          />

          {/* ROLE SELECT */}
          <FormControl fullWidth error={!!errors.teacherRole}>
            <InputLabel>Role</InputLabel>
            <Select
              name="teacherRole"
              value={formData.teacherRole || ""}
              label="Role"
              onChange={handleChange}
            >
              {ROLE_OPTIONS.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* SEMESTERS MULTI-SELECT */}
          <FormControl fullWidth>
            <InputLabel>Semesters</InputLabel>
            <Select
              multiple
              value={semesters}
              label="Semesters"
              onChange={(e) => {
                const selected = e.target.value as string[];
                setSemesters(selected);

                // Remove subjectCodes not in selected semesters
                setFormData((prev) => ({
                  ...prev,
                  courseCodes: prev.courseCodes?.filter((code) =>
                    selected.some((sem) =>
                      BIM_COURSES[sem as keyof typeof BIM_COURSES].some(
                        (c) => c.value === code
                      )
                    )
                  ),
                }));
              }}
              renderValue={(selected) => (selected as string[]).join(", ")}
            >
              {Object.keys(BIM_COURSES).map((sem) => (
                <MenuItem key={sem} value={sem}>
                  <Checkbox checked={semesters.includes(sem)} />
                  <ListItemText primary={sem} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* SUBJECTS MULTI-SELECT */}
          <FormControl
            fullWidth
            error={!!errors.subjectCodes}
            disabled={!semesters.length}
          >
            <InputLabel>Subjects</InputLabel>
            <Select
              multiple
              name="subjectCodes"
              value={formData.courseCodes || []}
              label="Subjects"
              onChange={(e) => {
                const selected = e.target.value as string[];
                setFormData((prev) => ({
                  ...prev,
                  courseCodes: selected,
                }));
              }}
              renderValue={(selected) => (selected as string[]).join(", ")}
            >
              {availableSubjects.map((course) => (
                <MenuItem key={course.value} value={course.value}>
                  <Checkbox
                    checked={formData.courseCodes?.includes(course.value)}
                  />
                  <ListItemText primary={course.label} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Total Subjects"
            value={formData.totalSubjects}
            disabled
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained">
          {initialData ? "Update" : "Add"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TeacherFormDialog;
