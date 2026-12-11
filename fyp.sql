-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 11, 2026 at 03:06 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `fyp`
--

-- --------------------------------------------------------

--
-- Table structure for table `department`
--

CREATE TABLE `department` (
  `DepartmentCode` varchar(50) NOT NULL,
  `DepartmentName` varchar(150) NOT NULL,
  `OptionCode` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `department`
--

INSERT INTO `department` (`DepartmentCode`, `DepartmentName`, `OptionCode`) VALUES
('DEPT-CIV', 'Civil Engineering Department', 'OPT-CE'),
('DEPT-EEE', 'Electrical & Electronics Department', 'OPT-ET'),
('DEPT-HOS', 'Tourism & Hospitality Department', 'OPT-HM'),
('DEPT-ICT', 'ICT Department', 'OPT-IT');

-- --------------------------------------------------------

--
-- Table structure for table `option`
--

CREATE TABLE `option` (
  `OptionCode` varchar(50) NOT NULL,
  `OptionName` varchar(150) NOT NULL,
  `StudnetRegNumber` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `option`
--

INSERT INTO `option` (`OptionCode`, `OptionName`, `StudnetRegNumber`) VALUES
('OPT-CE', 'Civil Engineering', NULL),
('OPT-ET', 'Electronics & Telecommunication', NULL),
('OPT-HM', 'Hospitality Management', NULL),
('OPT-IT', 'Information Technology', '24rp0647');

-- --------------------------------------------------------

--
-- Table structure for table `project`
--

CREATE TABLE `project` (
  `ProjectCode` varchar(50) NOT NULL,
  `ProjectName` varchar(200) NOT NULL,
  `ProjectProblems` text NOT NULL,
  `ProjectSolutions` text NOT NULL,
  `ProjectAbstract` text NOT NULL,
  `ProjectDissertation` varchar(255) DEFAULT 'Pending submission',
  `ProjectSourceCodes` varchar(255) DEFAULT 'Pending submission',
  `OptionCode` varchar(50) NOT NULL,
  `StudentRegNumber` varchar(50) DEFAULT NULL,
  `ProjectStatus` enum('Pending','Approved','Completed') NOT NULL DEFAULT 'Pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `project`
--

INSERT INTO `project` (`ProjectCode`, `ProjectName`, `ProjectProblems`, `ProjectSolutions`, `ProjectAbstract`, `ProjectDissertation`, `ProjectSourceCodes`, `OptionCode`, `StudentRegNumber`, `ProjectStatus`) VALUES
('PRJ-2025-001', 'Smart Irrigation System for Musanze Farmers', 'Farmers in Musanze lose crops due to irregular rainfall and manual watering guesswork.', 'IoT soil moisture sensors connected to an automated water pump and mobile alerts.', 'An automated solar-powered irrigation platform designed for small-scale potato and vegetable farmers in Musanze District.', 'Dissertation_Smart_Irrigation_2025.pdf', 'https://github.com/rp-musanze-fyp/smart-irrigation', 'OPT-ET', NULL, 'Completed'),
('PRJ-2025-002', 'Campus Hostel Allocation and Fee Tracking Portal', 'Manual hostel room allocation causes double booking and delays in tracking student accommodation payments.', 'A web portal automating room applications, hostel assignment, and digital receipt verification.', 'A centralized web management system for RP Musanze College student accommodation and fee reporting.', 'Dissertation_Hostel_Portal_2025.pdf', 'https://github.com/rp-musanze-fyp/campus-hostel-portal', 'OPT-IT', NULL, 'Completed'),
('PRJ-2026-2027', 'Digital waste collection and payment management', 'In Musanze town, households and waste collection companies rely on paper receipts and manual schedules. This causes missed garbage pickups, unrecorded cash payments, late fee tracking, and poor accountability between residents, collectors, and district sanitation officers.', 'A web and mobile-friendly platform where households register their zones, view weekly collection schedules, pay monthly waste fees via mobile money/digital receipts, and report missed pickups while collection companies track routes, confirmed pickups, and revenue in real time.', 'The Digital Waste Collection and Payment Management System modernizes urban sanitation operations in Musanze District by connecting households, waste collectors, and administrators on one transparent platform. It automates collection scheduling, digital billing, payment verification, and service feedback to improve cleanliness and financial tracking.', 'Dissertation_Digital_Waste_Collection_2026.pdf', 'https://github.com/rp-musanze-student/digital-waste-collection-payment', 'OPT-IT', '24rp0647', 'Completed');

-- --------------------------------------------------------

--
-- Table structure for table `projectmessage`
--

CREATE TABLE `projectmessage` (
  `MessageId` int(11) NOT NULL,
  `ProjectCode` varchar(50) NOT NULL,
  `SenderRole` enum('Student','Supervisor') NOT NULL,
  `SenderName` varchar(150) NOT NULL,
  `MessageText` text NOT NULL,
  `SentAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `projectmessage`
--

INSERT INTO `projectmessage` (`MessageId`, `ProjectCode`, `SenderRole`, `SenderName`, `MessageText`, `SentAt`) VALUES
(1, 'PRJ-2026-2027', 'Supervisor', 'Alphonse NTWARI', 'Greate idea!! and modify text style', '2026-12-09 19:07:52'),
(2, 'PRJ-2026-2027', 'Supervisor', 'Alphonse NTWARI', 'keep it going', '2026-12-09 19:08:22'),
(3, 'PRJ-2026-2027', 'Student', 'UWITIJE Divine', 'thanks lecture', '2026-12-09 19:09:32');

-- --------------------------------------------------------

--
-- Table structure for table `student`
--

CREATE TABLE `student` (
  `StudentRegNumber` varchar(50) NOT NULL,
  `StudentFirstName` varchar(100) NOT NULL,
  `StudentLastName` varchar(100) NOT NULL,
  `StudentGender` varchar(20) NOT NULL,
  `StudentEmail` varchar(150) NOT NULL,
  `StudentPhoneNumber` varchar(30) NOT NULL,
  `Password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student`
--

INSERT INTO `student` (`StudentRegNumber`, `StudentFirstName`, `StudentLastName`, `StudentGender`, `StudentEmail`, `StudentPhoneNumber`, `Password`) VALUES
('24rp0647', 'UWITIJE', 'Divine', 'Female', 'uwitijedivine4@gmail.com', '07870233903', 'a585e0a3481aefe672defa45b9a66b73:a40a67986ba3bfda5ef331231cd0e2cb1f9585791936065659bc4818c84cde30a710df874cf5966f1f16a63bcad419f68c24ac10741951044eab06b36f1635a3');

-- --------------------------------------------------------

--
-- Table structure for table `supervisor`
--

CREATE TABLE `supervisor` (
  `SupervisorEmail` varchar(150) NOT NULL,
  `SpervisorFirstName` varchar(100) NOT NULL,
  `SupervisorLastName` varchar(100) NOT NULL,
  `SpervisorPhoneNumber` varchar(30) NOT NULL,
  `ProjectCode` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `supervisor`
--

INSERT INTO `supervisor` (`SupervisorEmail`, `SpervisorFirstName`, `SupervisorLastName`, `SpervisorPhoneNumber`, `ProjectCode`) VALUES
('supervisor@rp.ac.rw', 'Alphonse', 'NTWARI', '0788812345', 'PRJ-2026-2027');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `department`
--
ALTER TABLE `department`
  ADD PRIMARY KEY (`DepartmentCode`),
  ADD KEY `OptionCode` (`OptionCode`);

--
-- Indexes for table `option`
--
ALTER TABLE `option`
  ADD PRIMARY KEY (`OptionCode`),
  ADD KEY `StudnetRegNumber` (`StudnetRegNumber`);

--
-- Indexes for table `project`
--
ALTER TABLE `project`
  ADD PRIMARY KEY (`ProjectCode`),
  ADD KEY `OptionCode` (`OptionCode`),
  ADD KEY `StudentRegNumber` (`StudentRegNumber`);

--
-- Indexes for table `projectmessage`
--
ALTER TABLE `projectmessage`
  ADD PRIMARY KEY (`MessageId`),
  ADD KEY `ProjectCode` (`ProjectCode`);

--
-- Indexes for table `student`
--
ALTER TABLE `student`
  ADD PRIMARY KEY (`StudentRegNumber`),
  ADD UNIQUE KEY `StudentEmail` (`StudentEmail`),
  ADD UNIQUE KEY `StudentPhoneNumber` (`StudentPhoneNumber`);

--
-- Indexes for table `supervisor`
--
ALTER TABLE `supervisor`
  ADD PRIMARY KEY (`SupervisorEmail`),
  ADD KEY `ProjectCode` (`ProjectCode`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `projectmessage`
--
ALTER TABLE `projectmessage`
  MODIFY `MessageId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `department`
--
ALTER TABLE `department`
  ADD CONSTRAINT `department_ibfk_1` FOREIGN KEY (`OptionCode`) REFERENCES `option` (`OptionCode`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `option`
--
ALTER TABLE `option`
  ADD CONSTRAINT `option_ibfk_1` FOREIGN KEY (`StudnetRegNumber`) REFERENCES `student` (`StudentRegNumber`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `project`
--
ALTER TABLE `project`
  ADD CONSTRAINT `project_ibfk_1` FOREIGN KEY (`OptionCode`) REFERENCES `option` (`OptionCode`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `project_ibfk_2` FOREIGN KEY (`StudentRegNumber`) REFERENCES `student` (`StudentRegNumber`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `projectmessage`
--
ALTER TABLE `projectmessage`
  ADD CONSTRAINT `projectmessage_ibfk_1` FOREIGN KEY (`ProjectCode`) REFERENCES `project` (`ProjectCode`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `supervisor`
--
ALTER TABLE `supervisor`
  ADD CONSTRAINT `supervisor_ibfk_1` FOREIGN KEY (`ProjectCode`) REFERENCES `project` (`ProjectCode`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
