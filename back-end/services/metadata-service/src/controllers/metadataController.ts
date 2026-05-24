import { Request, Response } from "express";
import Major from "../../../../shared/models/Major";
import Skill from "../../../../shared/models/Skill";
import { AuthRequest } from "../../../../shared/middleware/authMiddleware";

export const getAllMajors = async (req: Request, res: Response) => {
    try {
        const majors = await Major.find().sort({ name: 1 });
        res.status(200).json({ majors });
    } catch (err: any) {
        res.status(500).json({ message: err.message || "Failed to fetch majors" });
    }
};

export const createMajor = async (req: AuthRequest, res: Response) => {
    try {
        const { name } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Major name is required" });
        }

        const existingMajor = await Major.findOne({ name: name.trim() });
        if (existingMajor) {
            return res.status(400).json({ message: "Major already exists" });
        }

        const major = new Major({ name: name.trim() });
        await major.save();

        res.status(201).json({ message: "Major created successfully", major });
    } catch (err: any) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "Major already exists" });
        }
        res.status(500).json({ message: err.message || "Failed to create major" });
    }
};

export const updateMajor = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Major name is required" });
        }

        const major = await Major.findById(id);
        if (!major) {
            return res.status(404).json({ message: "Major not found" });
        }

        const existingMajor = await Major.findOne({ name: name.trim(), _id: { $ne: id } });
        if (existingMajor) {
            return res.status(400).json({ message: "Major name already exists" });
        }

        major.name = name.trim();
        await major.save();

        res.status(200).json({ message: "Major updated successfully", major });
    } catch (err: any) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "Major name already exists" });
        }
        res.status(500).json({ message: err.message || "Failed to update major" });
    }
};

export const deleteMajor = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const major = await Major.findByIdAndDelete(id);
        if (!major) {
            return res.status(404).json({ message: "Major not found" });
        }

        res.status(200).json({ message: "Major deleted successfully" });
    } catch (err: any) {
        res.status(500).json({ message: err.message || "Failed to delete major" });
    }
};

export const getAllSkills = async (req: Request, res: Response) => {
    try {
        const skills = await Skill.find().sort({ category: 1, name: 1 });
        
        const skillsByCategory = skills.reduce((acc: any, skill) => {
            if (!acc[skill.category]) {
                acc[skill.category] = [];
            }
            acc[skill.category].push({
                label: skill.name,
                value: skill.name,
            });
            return acc;
        }, {});

        const groupedSkills = Object.entries(skillsByCategory).map(([category, options]: [string, any]) => ({
            label: category,
            options: options,
        }));

        res.status(200).json({ 
            skills,
            groupedSkills 
        });
    } catch (err: any) {
        res.status(500).json({ message: err.message || "Failed to fetch skills" });
    }
};

export const createSkill = async (req: AuthRequest, res: Response) => {
    try {
        const { name, category } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Skill name is required" });
        }

        if (!category || typeof category !== "string" || category.trim() === "") {
            return res.status(400).json({ message: "Skill category is required" });
        }

        const existingSkill = await Skill.findOne({ 
            name: name.trim(), 
            category: category.trim() 
        });
        if (existingSkill) {
            return res.status(400).json({ message: "Skill already exists in this category" });
        }

        const skill = new Skill({ 
            name: name.trim(), 
            category: category.trim() 
        });
        await skill.save();

        res.status(201).json({ message: "Skill created successfully", skill });
    } catch (err: any) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "Skill already exists in this category" });
        }
        res.status(500).json({ message: err.message || "Failed to create skill" });
    }
};

export const updateSkill = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, category } = req.body;

        if (!name || typeof name !== "string" || name.trim() === "") {
            return res.status(400).json({ message: "Skill name is required" });
        }

        if (!category || typeof category !== "string" || category.trim() === "") {
            return res.status(400).json({ message: "Skill category is required" });
        }

        const skill = await Skill.findById(id);
        if (!skill) {
            return res.status(404).json({ message: "Skill not found" });
        }

        const existingSkill = await Skill.findOne({ 
            name: name.trim(), 
            category: category.trim(),
            _id: { $ne: id }
        });
        if (existingSkill) {
            return res.status(400).json({ message: "Skill already exists in this category" });
        }

        skill.name = name.trim();
        skill.category = category.trim();
        await skill.save();

        res.status(200).json({ message: "Skill updated successfully", skill });
    } catch (err: any) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "Skill already exists in this category" });
        }
        res.status(500).json({ message: err.message || "Failed to update skill" });
    }
};

export const deleteSkill = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const skill = await Skill.findByIdAndDelete(id);
        if (!skill) {
            return res.status(404).json({ message: "Skill not found" });
        }

        res.status(200).json({ message: "Skill deleted successfully" });
    } catch (err: any) {
        res.status(500).json({ message: err.message || "Failed to delete skill" });
    }
};

